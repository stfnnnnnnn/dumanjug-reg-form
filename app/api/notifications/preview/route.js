import { NextResponse } from 'next/server';
import { sanitizeAndValidateSubmission, isAllowedOrigin } from '../../../../lib/security.mjs';
import { mapFormToDatabaseRecords } from '../../../../lib/backend-mapper.mjs';
import { buildNotificationOutboxEntries } from '../../../../lib/notifications.mjs';

/**
 * Dry-run endpoint allowing stakeholders/developers to preview bilingual SMS & Email
 * notifications generated from synthetic form answers without sending any external messages.
 */
export async function POST(request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, code: 'FORBIDDEN_ORIGIN' }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: 'INVALID_JSON' }, { status: 400 });
  }

  const validated = sanitizeAndValidateSubmission(body?.answers ?? {});
  if (!validated.ok) {
    return NextResponse.json({ ok: false, code: validated.code, fieldErrors: validated.fieldErrors }, { status: 422 });
  }

  const eventType = body?.eventType || 'application_received';
  const language = body?.language === 'en' ? 'en' : 'ceb';
  const records = mapFormToDatabaseRecords(validated.data, { language });
  const entries = buildNotificationOutboxEntries(eventType, records.notificationRouting);

  return NextResponse.json({
    ok: true,
    dryRun: true,
    eventType,
    outbox: entries,
  });
}
