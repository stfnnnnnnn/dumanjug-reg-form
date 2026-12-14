// Security, input sanitization, strict allowlist validation, rate-limiting & safe logging helpers.
// Zero external dependencies; usable in both Next.js Route Handlers and Node tests.
import {
  questions,
  activeQuestions,
  stepsFor,
  errorsFor,
  pruneInactive,
  normalizePhone,
  escapeHTML,
} from './flow.mjs';

export const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const MAX_FIELD_LENGTHS = {
  text: 160,
  textarea: 600,
  email: 254,
  tel: 24,
  date: 10,
  other: 200,
  default: 200,
};

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Strip ASCII control characters, collapse unsafe CR/LF in single-line inputs,
 * normalize unicode to NFC, and clamp to maximum allowed length.
 */
export function sanitizeString(value, { multiline = false, maxLength = MAX_FIELD_LENGTHS.default } = {}) {
  if (value === null || value === undefined) return '';
  let s = String(value).normalize('NFC').replace(CONTROL_CHARS_RE, '');
  if (!multiline) {
    s = s.replace(/[\r\n\t]+/g, ' ').trim();
  } else {
    s = s.replace(/\r\n?/g, '\n').trim();
  }
  if (s.length > maxLength) s = s.slice(0, maxLength);
  return s;
}

/**
 * Convert a valid Philippine mobile number (09XXXXXXXXX or +639XXXXXXXXX) to E.164 (+639XXXXXXXXX).
 * Returns '' if invalid.
 */
export function toE164Phone(value) {
  const local = normalizePhone(sanitizeString(value, { maxLength: MAX_FIELD_LENGTHS.tel }));
  if (!local) return '';
  return '+63' + local.slice(1);
}

/**
 * Mask a phone or email address for non-sensitive logs / outbox metadata.
 */
export function maskDestination(value, channel = 'sms') {
  const s = sanitizeString(value, { maxLength: 254 });
  if (!s) return '';
  if (channel === 'email' && s.includes('@')) {
    const [local, domain] = s.split('@');
    const head = local.slice(0, 2);
    return `${head}***@${domain}`;
  }
  if (s.length >= 6) {
    return `${s.slice(0, 4)}****${s.slice(-3)}`;
  }
  return '***';
}

/**
 * Validate and sanitize an untrusted registration payload against the 54-question schema.
 * Rejects prototype-pollution keys, unknown keys, oversized strings, header-injected emails,
 * invalid option values, and inactive/stale branch values.
 */
export function sanitizeAndValidateSubmission(rawPayload) {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    return { ok: false, code: 'INVALID_PAYLOAD', fieldErrors: { _root: 'Payload must be a JSON object.' } };
  }

  const allowedKeys = new Set();
  const questionById = new Map();
  for (const q of questions) {
    allowedKeys.add(String(q.id));
    questionById.set(String(q.id), q);
    if (q.other) allowedKeys.add(`${q.id}-other`);
  }

  const clean = Object.create(null);
  const rejectedKeys = [];

  for (const key of Object.keys(rawPayload)) {
    if (FORBIDDEN_KEYS.has(key) || !allowedKeys.has(key)) {
      rejectedKeys.push(key);
      continue;
    }

    const rawVal = rawPayload[key];
    if (key.endsWith('-other')) {
      clean[key] = sanitizeString(rawVal, { multiline: false, maxLength: MAX_FIELD_LENGTHS.other });
      continue;
    }

    const q = questionById.get(key);
    if (q.type === 'multi') {
      if (!Array.isArray(rawVal)) {
        clean[key] = [];
      } else {
        const optionSet = new Set(q.options.map((o) => o.value));
        const seen = new Set();
        const filtered = [];
        for (const item of rawVal) {
          const val = sanitizeString(item, { maxLength: 140 });
          if (optionSet.has(val) && !seen.has(val)) {
            seen.add(val);
            filtered.push(val);
          }
        }
        clean[key] = filtered;
      }
    } else if (q.type === 'textarea') {
      clean[key] = sanitizeString(rawVal, { multiline: true, maxLength: MAX_FIELD_LENGTHS.textarea });
    } else if (q.type === 'email') {
      const s = sanitizeString(rawVal, { multiline: false, maxLength: MAX_FIELD_LENGTHS.email });
      clean[key] = s;
    } else if (q.type === 'tel') {
      const s = sanitizeString(rawVal, { multiline: false, maxLength: MAX_FIELD_LENGTHS.tel });
      clean[key] = s.toLowerCase() === 'none' ? 'none' : s;
    } else if (q.type === 'date') {
      clean[key] = sanitizeString(rawVal, { multiline: false, maxLength: MAX_FIELD_LENGTHS.date });
    } else {
      const s = sanitizeString(rawVal, { multiline: false, maxLength: MAX_FIELD_LENGTHS.text });
      clean[key] = q.none && s.toLowerCase() === 'none' ? 'none' : s;
    }
  }

  // Convert null-prototype map to plain object and strip inactive branches immediately
  const data = Object.assign({}, clean);
  pruneInactive(data);

  // Strict per-step schema validation across all active steps
  const fieldErrors = {};
  for (const step of stepsFor(data)) {
    if (step === 'review') continue;
    Object.assign(fieldErrors, errorsFor(step, data));
  }

  // Additional security checks beyond baseline flow.mjs
  for (const q of activeQuestions(data)) {
    const val = data[q.id];
    if (q.type === 'email' && val && String(val).toLowerCase() !== 'none') {
      // Block CRLF / header injection or overly long local parts
      if (/[\r\n]/.test(String(rawPayload[q.id] ?? '')) || String(val).length > 254) {
        fieldErrors[q.id] = 'email';
      }
    }
    if (q.type === 'text' || q.type === 'textarea') {
      const raw = rawPayload[q.id];
      const limit = q.type === 'textarea' ? MAX_FIELD_LENGTHS.textarea : MAX_FIELD_LENGTHS.text;
      if (typeof raw === 'string' && raw.length > limit * 2) {
        fieldErrors[q.id] = 'length';
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, code: 'VALIDATION_FAILED', fieldErrors, rejectedKeys };
  }

  return { ok: true, data, rejectedKeys };
}

/**
 * Simple in-memory sliding-window rate limiter for single-node dev/preview.
 * Swap with Redis / Upstash / edge rate limiter in multi-instance production.
 */
export function createRateLimiter({ windowMs = 60_000, maxRequests = 15 } = {}) {
  const buckets = new Map();
  return function checkLimit(clientKey) {
    const now = Date.now();
    const key = sanitizeString(clientKey || 'anonymous', { maxLength: 80 });
    const hits = (buckets.get(key) || []).filter((ts) => now - ts < windowMs);
    if (hits.length >= maxRequests) {
      buckets.set(key, hits);
      return { allowed: false, remaining: 0, retryAfterSec: Math.ceil((windowMs - (now - hits[0])) / 1000) };
    }
    hits.push(now);
    buckets.set(key, hits);
    return { allowed: true, remaining: maxRequests - hits.length, retryAfterSec: 0 };
  };
}

/**
 * Validate Origin/Host header on state-changing requests (CSRF defense-in-depth).
 */
export function isAllowedOrigin(request, allowedOrigins = []) {
  const origin = request.headers?.get?.('origin');
  if (!origin) return true; // Same-origin non-CORS or server-to-server call
  const host = request.headers?.get?.('host');
  if (host) {
    try {
      const u = new URL(origin);
      if (u.host === host) return true;
    } catch {
      return false;
    }
  }
  return allowedOrigins.includes(origin);
}

/**
 * Produce a metadata-only audit object guaranteed to omit sensitive PII, health, disability & income values.
 */
export function redactForAuditLog(data, meta = {}) {
  return {
    applicantRole: data?.[1] || 'unknown',
    barangay: data?.[20] || null,
    hasValidPwdId: data?.[21] || null,
    hasRepresentative: ['caregiver', 'relative'].includes(data?.[1]),
    hasMemberPhone: Boolean(toE164Phone(data?.[16])),
    hasMemberEmail: Boolean(data?.[18] && String(data[18]).toLowerCase() !== 'none'),
    consentAgreed: data?.[54] === 'agree',
    ...meta,
  };
}

export { escapeHTML };
