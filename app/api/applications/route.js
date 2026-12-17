// UPDATED: Use the explicit entry point for Node.js ESM compatibility.
import { NextResponse } from 'next/server.js';
import { createHash } from 'node:crypto';
import {
  sanitizeAndValidateSubmission,
  createRateLimiter,
  isAllowedOrigin,
  redactForAuditLog,
} from '../../../lib/security.mjs';
import {
  DECLARATION_TEXT_EN,
  mapFormToDatabaseRecords,
  buildParameterizedInsertPlan,
} from '../../../lib/backend-mapper.mjs';
import { buildNotificationOutboxEntries, dispatchNotification } from '../../../lib/notifications.mjs';

const checkRateLimit = createRateLimiter({ windowMs: 60_000, maxRequests: 10 });

// ADDED: Set a 64 KB maximum for incoming application request bodies.
const MAX_REQUEST_BODY_BYTES = 65_536;

export async function POST(request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, code: 'FORBIDDEN_ORIGIN' }, { status: 403 });
  }

  const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, code: 'RATE_LIMITED', retryAfterSec: rate.retryAfterSec },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
    );
  }

  // ADDED: Reject requests that declare a body size larger than the 64 KB limit.
  const contentLength = Number(request.headers.get('content-length') || 0);

  if (contentLength > MAX_REQUEST_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, code: 'PAYLOAD_TOO_LARGE' },
      { status: 413 }
    );
  }

  // UPDATED: Read the request body as a stream to enforce the actual 64 KB limit.
  let body;

  try {
    const reader = request.body?.getReader();

    if (!reader) {
      return NextResponse.json(
        { ok: false, code: 'INVALID_JSON' },
        { status: 400 }
      );
    }

    const chunks = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > MAX_REQUEST_BODY_BYTES) {
        await reader.cancel().catch(() => {});

        return NextResponse.json(
          { ok: false, code: 'PAYLOAD_TOO_LARGE' },
          { status: 413 }
        );
      }

      chunks.push(value);
    }

    // ADDED: Reconstruct and parse the body after confirming it is within the size limit.
    const bodyBytes = new Uint8Array(totalBytes);
    let offset = 0;

    for (const chunk of chunks) {
      bodyBytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    body = JSON.parse(new TextDecoder().decode(bodyBytes));
  } catch {
    return NextResponse.json(
      { ok: false, code: 'INVALID_JSON' },
      { status: 400 }
    );
  }

  const answers = body?.answers ?? body;
  const language = body?.language === 'en' ? 'en' : 'ceb';
  const idempotencyKey = request.headers.get('idempotency-key') || null;

  const validated = sanitizeAndValidateSubmission(answers);
  if (!validated.ok) {
    return NextResponse.json(
      { ok: false, code: validated.code, fieldErrors: validated.fieldErrors },
      { status: 422 }
    );
  }

  const declarationSha256 = createHash('sha256').update(DECLARATION_TEXT_EN).digest('hex');
  const records = mapFormToDatabaseRecords(validated.data, {
    language,
    idempotencyKey,
    declarationSha256,
    sourceChannel: 'web_portal',
  });

  const sqlPlan = buildParameterizedInsertPlan(records);
  const outboxEntries = buildNotificationOutboxEntries('application_received', records.notificationRouting);

  // Dry-run dispatch until approved database pool & notification credentials are provisioned.
  const dispatchPreview = await Promise.all(
    outboxEntries.map((entry) => dispatchNotification(entry, { provider: 'mock' }))
  );

  // Metadata-only audit snapshot (never includes disability/health/income/raw PII).
  const auditSummary = redactForAuditLog(validated.data, {
    applicationRef: records.application.application_ref,
    sqlStepsPrepared: sqlPlan.length,
    notificationChannels: outboxEntries.map((e) => e.channel),
  });

  return NextResponse.json(
    {
      ok: true,
      mode: process.env.DATABASE_URL ? 'database_ready_adapter_required' : 'dry_run_demo',
      applicationRef: records.application.application_ref,
      status: records.application.status,
      notifications: outboxEntries.map((entry, idx) => ({
        channel: entry.channel,
        destinationMasked: entry.destination_masked,
        status: dispatchPreview[idx]?.status || entry.status,
      })),
      auditSummary,
    },
    { status: 201 }
  );
}
