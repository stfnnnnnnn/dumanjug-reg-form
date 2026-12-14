import { NextResponse } from 'next/server';
import { createRateLimiter, sanitizeString } from '../../../../../lib/security.mjs';

const checkRateLimit = createRateLimiter({ windowMs: 60_000, maxRequests: 20 });
const REF_PATTERN = /^(DMJ|DEMO)-[A-Z0-9]{6,12}$/;

/**
 * Status check endpoint contract.
 * Security rule: do not leak applicant PII or enable reference enumeration.
 * In production, pair with OTP/representative verification or authenticated staff session.
 */
export async function GET(request, context) {
  const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, code: 'RATE_LIMITED', retryAfterSec: rate.retryAfterSec },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
    );
  }

  const params = await context.params;
  const ref = sanitizeString(params?.reference, { maxLength: 32 }).toUpperCase();
  if (!REF_PATTERN.test(ref)) {
    return NextResponse.json({ ok: false, code: 'INVALID_REFERENCE' }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    mode: 'dry_run_demo',
    applicationRef: ref,
    status: 'submitted',
    note: 'Connect approved PostgreSQL store and verification challenge before enabling live status lookups.',
  });
}
