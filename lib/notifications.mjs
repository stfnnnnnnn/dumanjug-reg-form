// Bilingual (Bisaya + English) SMS & Email notification templates and provider adapter contracts.
// Privacy rule (RA 10173): outbound SMS/email payloads MUST NEVER contain sensitive disability,
// medical/therapy, household income, or third-party emergency contact details.
import { sanitizeString } from './security.mjs';

const SAFE_VARS_ALLOWLIST = new Set(['firstName', 'applicationRef', 'statusLabel', 'officeNote']);

export const NOTIFICATION_TEMPLATES = {
  application_received: {
    ceb: {
      sms: ({ firstName, applicationRef }) =>
        `Dumanjug PWD: Maayong adlaw ${firstName}! Nadawat ang imong membership application (Ref: ${applicationRef}). I-review pa kini sa federation. Tipigi ni nga reference number.`,
      emailSubject: ({ applicationRef }) =>
        `Nadawat ang imong Dumanjug PWD application (${applicationRef})`,
      emailText: ({ firstName, applicationRef }) =>
        `Maayong adlaw ${firstName},\n\nNadawat ang imong Dumanjug Federation of PWD membership application.\nReference number: ${applicationRef}\n\nPalihog timan-i nga ang pagpasa sa application dili pa awtomatikong approval. Pahibal-on ka namo kung naa nay update o dugang pangutana.\n\n— Dumanjug Federation of Persons with Disabilities`,
    },
    en: {
      sms: ({ firstName, applicationRef }) =>
        `Dumanjug PWD: Hello ${firstName}, we received your membership application (Ref: ${applicationRef}). It is now queued for review. Please keep this reference number.`,
      emailSubject: ({ applicationRef }) =>
        `Dumanjug PWD membership application received (${applicationRef})`,
      emailText: ({ firstName, applicationRef }) =>
        `Hello ${firstName},\n\nWe have received your Dumanjug Federation of PWD membership application.\nReference number: ${applicationRef}\n\nPlease note that submitting an application does not automatically guarantee membership approval. We will notify you once our team reviews your record.\n\n— Dumanjug Federation of Persons with Disabilities`,
    },
  },
  status_under_review: {
    ceb: {
      sms: ({ firstName, applicationRef }) =>
        `Dumanjug PWD: Kumusta ${firstName}, gi-review na karon sa federation ang imong application (${applicationRef}). Pahibal-on ka namo sa sunod nga update.`,
      emailSubject: ({ applicationRef }) =>
        `Update sa imong Dumanjug PWD application (${applicationRef})`,
      emailText: ({ firstName, applicationRef }) =>
        `Kumusta ${firstName},\n\nAng imong membership application (${applicationRef}) gi-review na karon sa Dumanjug Federation of PWD.\n\n— Dumanjug Federation of Persons with Disabilities`,
    },
    en: {
      sms: ({ firstName, applicationRef }) =>
        `Dumanjug PWD: Hello ${firstName}, your membership application (${applicationRef}) is currently under review by the federation.`,
      emailSubject: ({ applicationRef }) =>
        `Your Dumanjug PWD application (${applicationRef}) is under review`,
      emailText: ({ firstName, applicationRef }) =>
        `Hello ${firstName},\n\nYour membership application (${applicationRef}) is currently being reviewed by the Dumanjug Federation of PWD.\n\n— Dumanjug Federation of Persons with Disabilities`,
    },
  },
  additional_info_needed: {
    ceb: {
      sms: ({ firstName, applicationRef }) =>
        `Dumanjug PWD: Maayong adlaw ${firstName}, naa pay gamay nga detalye nga kinahanglan i-confirm para sa imong application (${applicationRef}). Palihog kontaka ang inyong barangay PWD focal person o opisina.`,
      emailSubject: ({ applicationRef }) =>
        `Kinahanglan og dugang detalye para sa application (${applicationRef})`,
      emailText: ({ firstName, applicationRef }) =>
        `Maayong adlaw ${firstName},\n\nNaa pay dugang detalye nga kinahanglan i-confirm para sa imong membership application (${applicationRef}). Palihog duol o pakig-istorya sa inyong barangay PWD focal person o sa Dumanjug PWD office.\n\n— Dumanjug Federation of Persons with Disabilities`,
    },
    en: {
      sms: ({ firstName, applicationRef }) =>
        `Dumanjug PWD: Hello ${firstName}, we need a quick clarification for your application (${applicationRef}). Please reach out to your barangay PWD focal person or municipal PWD desk.`,
      emailSubject: ({ applicationRef }) =>
        `Clarification needed for Dumanjug PWD application (${applicationRef})`,
      emailText: ({ firstName, applicationRef }) =>
        `Hello ${firstName},\n\nWe need to clarify a few details on your membership application (${applicationRef}). Please coordinate with your barangay PWD focal person or the Dumanjug PWD office.\n\n— Dumanjug Federation of Persons with Disabilities`,
    },
  },
  membership_approved: {
    ceb: {
      sms: ({ firstName, applicationRef }) =>
        `Dumanjug PWD: Pahalipay ${firstName}! Aprubado na ang imong membership application (${applicationRef}). Pahibal-on ka sa sunod nga schedule sa federation.`,
      emailSubject: ({ applicationRef }) =>
        `Aprubado na ang imong Dumanjug PWD membership (${applicationRef})`,
      emailText: ({ firstName, applicationRef }) =>
        `Pahalipay ${firstName}!\n\nAprubado na ang imong membership application (${applicationRef}) sa Dumanjug Federation of Persons with Disabilities.\n\n— Dumanjug Federation of Persons with Disabilities`,
    },
    en: {
      sms: ({ firstName, applicationRef }) =>
        `Dumanjug PWD: Congratulations ${firstName}! Your membership application (${applicationRef}) has been approved. Stay tuned for federation updates.`,
      emailSubject: ({ applicationRef }) =>
        `Your Dumanjug PWD membership is approved (${applicationRef})`,
      emailText: ({ firstName, applicationRef }) =>
        `Congratulations ${firstName}!\n\nYour membership application (${applicationRef}) with the Dumanjug Federation of Persons with Disabilities has been approved.\n\n— Dumanjug Federation of Persons with Disabilities`,
    },
  },
};

/**
 * Render safe, non-sensitive notification outbox items from mapped routing targets.
 */
export function buildNotificationOutboxEntries(eventType, routing, rawVars = {}) {
  const tplGroup = NOTIFICATION_TEMPLATES[eventType];
  if (!tplGroup) throw new Error(`Unknown notification event_type: ${eventType}`);

  // Strip any unexpected/sensitive variables via strict allowlist
  const safeVars = {
    firstName: sanitizeString(rawVars.firstName ?? routing.recipientFirstName ?? 'Applicant', { maxLength: 60 }),
    applicationRef: sanitizeString(rawVars.applicationRef ?? routing.applicationRef ?? 'DMJ-PENDING', { maxLength: 32 }),
  };
  for (const [k, v] of Object.entries(rawVars)) {
    if (SAFE_VARS_ALLOWLIST.has(k) && v) {
      safeVars[k] = sanitizeString(v, { maxLength: 120 });
    }
  }

  return (routing.targets || []).map((target) => {
    const lang = target.language === 'en' ? 'en' : 'ceb';
    const tpl = tplGroup[lang];
    const idempotencyKey = `${safeVars.applicationRef}:${eventType}:${target.channel}`;

    if (target.channel === 'none') {
      return {
        event_type: eventType,
        channel: 'none',
        owner: target.owner,
        destination_masked: null,
        language: lang,
        template_key: `${eventType}.${lang}.none`,
        template_vars: safeVars,
        idempotency_key: idempotencyKey,
        status: 'skipped_no_channel',
        preview: null,
      };
    }

    const preview =
      target.channel === 'sms'
        ? { body: tpl.sms(safeVars) }
        : { subject: tpl.emailSubject(safeVars), text: tpl.emailText(safeVars) };

    return {
      event_type: eventType,
      channel: target.channel,
      owner: target.owner,
      destination_masked: target.destinationMasked,
      language: lang,
      template_key: `${eventType}.${lang}.${target.channel}`,
      template_vars: safeVars,
      idempotency_key: idempotencyKey,
      status: 'pending',
      preview,
    };
  });
}

/**
 * Provider-agnostic notification dispatcher contract.
 * Defaults strictly to dry-run ('mock') so zero external SMS/email calls or costs happen
 * unless explicitly configured with approved credentials in production.
 */
export async function dispatchNotification(entry, { provider = process.env.NOTIFICATION_PROVIDER || 'mock' } = {}) {
  if (entry.channel === 'none' || entry.status === 'skipped_no_channel') {
    return { delivered: false, status: 'skipped_no_channel', provider: 'none' };
  }
  if (provider === 'mock') {
    return {
      delivered: false,
      dryRun: true,
      status: 'queued',
      provider: 'mock',
      providerMessageId: `MOCK-${entry.idempotency_key}`,
    };
  }
  // Future authorized adapters:
  // - SMS (Philippines): 'semaphore' (SEMAPHORE_API_KEY) or 'twilio' (TWILIO_ACCOUNT_SID)
  // - Email: 'resend' (RESEND_API_KEY) or 'smtp' (SMTP_HOST)
  throw new Error(`Notification provider "${provider}" requires approved credentials and server adapter wiring.`);
}
