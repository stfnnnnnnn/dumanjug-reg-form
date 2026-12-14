import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleData } from '../lib/flow.mjs';
import {
  sanitizeString,
  toE164Phone,
  sanitizeAndValidateSubmission,
  createRateLimiter,
  redactForAuditLog,
} from '../lib/security.mjs';
import {
  mapFormToDatabaseRecords,
  buildParameterizedInsertPlan,
  verifyAllSourceQuestionsMapped,
} from '../lib/backend-mapper.mjs';
import { buildNotificationOutboxEntries, dispatchNotification } from '../lib/notifications.mjs';

test('all 54 source questions have explicit SQL backend column mappings', () => {
  const res = verifyAllSourceQuestionsMapped();
  assert.equal(res.total, 54);
  assert.equal(res.mapped, 54);
  assert.deepEqual(res.missing, []);
});

test('sanitizeString strips control characters and clamps excessive length', () => {
  const dirty = 'Alex\u0000\u0007\r\nReyes';
  assert.equal(sanitizeString(dirty, { multiline: false, maxLength: 50 }), 'Alex Reyes');
  assert.equal(sanitizeString('a'.repeat(500), { maxLength: 100 }).length, 100);
});

test('toE164Phone normalizes valid Philippine numbers and rejects invalid ones', () => {
  assert.equal(toE164Phone('0912 345 6789'), '+639123456789');
  assert.equal(toE164Phone('+63 (912) 345-6789'), '+639123456789');
  assert.equal(toE164Phone('12345'), '');
  assert.equal(toE164Phone('none'), '');
});

test('sanitizeAndValidateSubmission blocks prototype pollution, unknown keys, and stale hidden branches', () => {
  const raw = {
    ...sampleData('member'),
    2: 'Should Be Pruned Representative',
    28: 'No',
    29: 'Should Be Pruned School',
    30: 'Unemployed',
    31: 'Should Be Pruned Job',
    unknownKey: 'malicious',
    __proto__: { polluted: true },
  };
  const res = sanitizeAndValidateSubmission(raw);
  assert.equal(res.ok, true);
  assert.equal(({}).polluted, undefined);
  assert.equal(res.data[2], undefined);
  assert.equal(res.data[29], undefined);
  assert.equal(res.data[31], undefined);
  assert.ok(res.rejectedKeys.includes('unknownKey'));
});

test('sanitizeAndValidateSubmission rejects email header injection and invalid canonical choices', () => {
  const raw = {
    ...sampleData('member'),
    18: 'user@example.com\r\nBcc: attacker@evil.test',
    20: 'Nonexistent Barangay; DROP TABLE members;--',
  };
  const res = sanitizeAndValidateSubmission(raw);
  assert.equal(res.ok, false);
  assert.equal(res.fieldErrors[18], 'email');
  assert.equal(res.fieldErrors[20], 'choice');
});

test('mapFormToDatabaseRecords produces normalized DTOs and parameterized SQL for all roles', () => {
  for (const role of ['member', 'caregiver', 'relative']) {
    const valid = sanitizeAndValidateSubmission(sampleData(role));
    assert.equal(valid.ok, true);
    const records = mapFormToDatabaseRecords(valid.data, { language: 'ceb', applicationRef: 'DMJ-TEST1234' });
    assert.equal(records.application.applicant_role, role);
    assert.equal(records.consentRecord.agreed, true);
    assert.equal(Boolean(records.representative), role !== 'member');
    const plan = buildParameterizedInsertPlan(records);
    assert.ok(plan.length >= 10);
    // Ensure parameterized placeholders are used and no raw user strings are interpolated into SQL
    for (const stmt of plan) {
      assert.ok(stmt.sql.includes('$1'));
      assert.ok(!stmt.sql.includes('Alex'));
    }
  }
});

test('notification outbox resolves phone/email/no-phone channels and never leaks sensitive disability or income data', async () => {
  const d = sampleData('caregiver');
  d[16] = '09123456789';
  d[18] = 'sample@example.com';
  d[23] = ['Psychosocial Disability'];
  d[33] = 'Below ₱1,000';
  const records = mapFormToDatabaseRecords(d, { language: 'ceb', applicationRef: 'DMJ-SAFE9999' });
  const entries = buildNotificationOutboxEntries('application_received', records.notificationRouting);
  assert.equal(entries.length, 2);
  const serialized = JSON.stringify(entries);
  assert.ok(serialized.includes('DMJ-SAFE9999'));
  assert.ok(!serialized.includes('Psychosocial'), 'Disability data must NEVER appear in outbound notifications');
  assert.ok(!serialized.includes('₱1,000'), 'Income data must NEVER appear in outbound notifications');

  const dry = await dispatchNotification(entries[0], { provider: 'mock' });
  assert.equal(dry.dryRun, true);
  assert.equal(dry.status, 'queued');

  // No-phone + no-email member gracefully queues skipped_no_channel
  const noPhone = sampleData('member');
  noPhone[16] = 'none';
  noPhone[18] = '';
  const npRecords = mapFormToDatabaseRecords(noPhone, { language: 'en', applicationRef: 'DMJ-NOPHONE1' });
  const npEntries = buildNotificationOutboxEntries('application_received', npRecords.notificationRouting);
  assert.equal(npEntries.length, 1);
  assert.equal(npEntries[0].channel, 'none');
  assert.equal(npEntries[0].status, 'skipped_no_channel');
});

test('rate limiter and audit log redaction protect abuse and privacy boundaries', () => {
  const limit = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
  assert.equal(limit('127.0.0.1').allowed, true);
  assert.equal(limit('127.0.0.1').allowed, true);
  assert.equal(limit('127.0.0.1').allowed, false);

  const audit = redactForAuditLog(sampleData('member'));
  const dump = JSON.stringify(audit);
  assert.ok(!dump.includes('Reyes'));
  assert.ok(!dump.includes('09123456789'));
});
