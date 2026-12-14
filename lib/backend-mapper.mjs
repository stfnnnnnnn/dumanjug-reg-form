// Deterministic backend mapping between the 54-question registration form (lib/flow.mjs)
// and the normalized PostgreSQL relational schema (db/schema.sql).
// Produces structured DTOs AND parameterized SQL statements (never string-interpolated).
import { toE164Phone, sanitizeString, maskDestination } from './security.mjs';
import { questions } from './flow.mjs';

export const DECLARATION_VERSION = 'dumanjug-pwd-v1';
export const DECLARATION_TEXT_EN =
  'I certify that all information I have provided is true, complete, and accurate. ' +
  'I authorize the Dumanjug Federation of Persons with Disabilities and the Municipal Government of Dumanjug ' +
  'to collect, process, store, and use my personal information for membership registration, planning, ' +
  'implementation of programs and services, and other legitimate purposes in accordance with the Data Privacy Act of 2012. ' +
  'I understand that submission of this application does not automatically guarantee approval of my membership.';

/**
 * Traceability map: every single source question Q1..Q54 -> SQL table & column.
 */
export const FIELD_TO_SQL_MAP = Object.freeze({
  1: 'membership_applications.applicant_role',
  2: 'representatives.full_name',
  3: 'representatives.relationship',
  4: 'contact_points(representative).phone_e164 / no_phone_declared',
  5: 'contact_points(representative).alt_phone_e164',
  6: 'contact_points(representative).email',
  7: 'representatives.complete_address',
  8: 'members.last_name',
  9: 'members.first_name',
  10: 'members.middle_name',
  11: 'members.suffix',
  12: 'members.sex',
  13: 'members.date_of_birth',
  14: 'members.civil_status',
  15: 'members.citizenship (+ citizenship_other)',
  16: 'contact_points(member).phone_e164 / no_phone_declared',
  17: 'contact_points(member).alt_phone_e164',
  18: 'contact_points(member).email',
  19: 'member_addresses.residential_address',
  20: 'member_addresses.barangay_name',
  21: 'application_disability_profiles.has_valid_pwd_id',
  22: 'application_disability_profiles.disability_classification',
  23: 'application_disability_types.disability_type (+ disability_type_other)',
  24: 'application_disability_profiles.cause_of_disability',
  25: 'application_functional_limitations.limitation (+ functional_limit_other)',
  26: 'application_assistive_devices.device_name (+ assistive_device_other)',
  27: 'application_socioeconomic_profiles.highest_education',
  28: 'application_socioeconomic_profiles.currently_studying',
  29: 'application_socioeconomic_profiles.school_institution',
  30: 'application_socioeconomic_profiles.employment_status',
  31: 'application_socioeconomic_profiles.occupation',
  32: 'application_socioeconomic_profiles.employer_or_business',
  33: 'application_socioeconomic_profiles.monthly_household_income',
  34: 'application_socioeconomic_profiles.skills_and_licenses',
  35: 'application_livelihood_interests.livelihood_option (+ livelihood_interest_other)',
  36: 'application_socioeconomic_profiles.interested_in_training',
  37: 'application_health_support_profiles.undergoes_therapy',
  38: 'application_health_support_profiles.therapy_type (+ therapy_type_other)',
  39: 'application_health_interests.area_of_interest (+ health_interest_other)',
  40: 'application_health_support_profiles.requires_caregiver',
  41: 'application_health_support_profiles.needs_daily_assistance',
  42: 'application_priority_needs.priority_need (+ priority_needs_other)',
  43: 'application_emergency_contacts.full_name',
  44: 'application_emergency_contacts.relationship',
  45: 'application_emergency_contacts.phone_e164',
  46: 'application_emergency_contacts.alt_phone_e164',
  47: 'application_emergency_contacts.complete_address',
  48: 'application_federation_participation.is_association_member',
  49: 'application_federation_participation.association_name',
  50: 'application_federation_participation.interested_in_volunteering',
  51: 'application_federation_participation.interested_as_officer',
  52: 'application_federation_interests.area_of_interest (+ federation_interest_other)',
  53: 'application_federation_participation.additional_comments',
  54: 'consent_records.agreed (+ declaration_version, declaration_sha256)',
});

const nullIfBlank = (v) => {
  const s = sanitizeString(v, { multiline: true, maxLength: 600 });
  if (!s || s.toLowerCase() === 'none') return null;
  return s;
};

const toBool = (v) => v === 'Yes';

function randomRefCode(prefix = 'DMJ') {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `${prefix}-${out}`;
}

/**
 * Map a validated 54-question draft into normalized relational DTOs matching db/schema.sql.
 */
export function mapFormToDatabaseRecords(
  data,
  {
    language = 'ceb',
    idempotencyKey = null,
    applicationRef = randomRefCode('DMJ'),
    declarationSha256 = 'pending-runtime-sha256',
    sourceChannel = 'web_portal',
  } = {}
) {
  const isRep = ['caregiver', 'relative'].includes(data[1]);
  const memberPhone = toE164Phone(data[16]) || null;
  const memberAltPhone = toE164Phone(data[17]) || null;
  const memberEmail = nullIfBlank(data[18]);
  const repPhone = isRep ? toE164Phone(data[4]) || null : null;
  const repAltPhone = isRep ? toE164Phone(data[5]) || null : null;
  const repEmail = isRep ? nullIfBlank(data[6]) : null;
  const isSharedNumber = Boolean(isRep && repPhone && memberPhone && repPhone === memberPhone);

  const member = {
    last_name: sanitizeString(data[8], { maxLength: 100 }),
    first_name: sanitizeString(data[9], { maxLength: 100 }),
    middle_name: nullIfBlank(data[10]),
    suffix: sanitizeString(data[11] || 'None', { maxLength: 24 }),
    sex: data[12],
    date_of_birth: data[13],
    civil_status: data[14],
    citizenship: data[15],
    citizenship_other: data[15] === 'Other' ? nullIfBlank(data['15-other']) : null,
    preferred_language: language === 'en' ? 'en' : 'ceb',
  };

  const memberContact = {
    owner_type: isSharedNumber ? 'family_shared' : 'member',
    phone_e164: memberPhone,
    alt_phone_e164: memberAltPhone,
    email: memberEmail,
    no_phone_declared: !memberPhone,
    is_shared_number: isSharedNumber,
    sms_opt_in: Boolean(memberPhone),
    email_opt_in: Boolean(memberEmail),
  };

  const representativeContact = isRep
    ? {
        owner_type: 'representative',
        phone_e164: repPhone,
        alt_phone_e164: repAltPhone,
        email: repEmail,
        no_phone_declared: !repPhone,
        is_shared_number: isSharedNumber,
        sms_opt_in: Boolean(repPhone),
        email_opt_in: Boolean(repEmail),
      }
    : null;

  const representative = isRep
    ? {
        full_name: sanitizeString(data[2], { maxLength: 160 }),
        relationship: data[3],
        complete_address: sanitizeString(data[7], { multiline: true, maxLength: 600 }),
      }
    : null;

  const address = {
    residential_address: sanitizeString(data[19], { multiline: true, maxLength: 600 }),
    barangay_name: data[20],
    municipality: 'Dumanjug',
    province: 'Cebu',
  };

  const application = {
    application_ref: applicationRef,
    idempotency_key: idempotencyKey,
    applicant_role: data[1],
    status: 'submitted',
    submission_language: language === 'en' ? 'en' : 'ceb',
    source_channel: sourceChannel,
  };

  const disabilityProfile = {
    has_valid_pwd_id: data[21],
    disability_classification: data[22],
    cause_of_disability: data[24],
    disability_type_other: Array.isArray(data[23]) && data[23].includes('Other') ? nullIfBlank(data['23-other']) : null,
    functional_limit_other: Array.isArray(data[25]) && data[25].includes('Other') ? nullIfBlank(data['25-other']) : null,
    assistive_device_other: Array.isArray(data[26]) && data[26].includes('Other') ? nullIfBlank(data['26-other']) : null,
  };

  const socioeconomicProfile = {
    highest_education: data[27],
    currently_studying: toBool(data[28]),
    school_institution: data[28] === 'Yes' ? nullIfBlank(data[29]) : null,
    employment_status: data[30],
    occupation: ['Unemployed', 'Retired'].includes(data[30]) ? null : nullIfBlank(data[31]),
    employer_or_business: ['Unemployed', 'Retired'].includes(data[30]) ? null : nullIfBlank(data[32]),
    monthly_household_income: data[33],
    skills_and_licenses: nullIfBlank(data[34]),
    livelihood_interest_other: Array.isArray(data[35]) && data[35].includes('Other') ? nullIfBlank(data['35-other']) : null,
    interested_in_training: toBool(data[36]),
  };

  const healthSupportProfile = {
    undergoes_therapy: toBool(data[37]),
    therapy_type: data[37] === 'Yes' ? nullIfBlank(data[38]) : null,
    therapy_type_other: data[37] === 'Yes' && data[38] === 'Other' ? nullIfBlank(data['38-other']) : null,
    health_interest_other: Array.isArray(data[39]) && data[39].includes('Other') ? nullIfBlank(data['39-other']) : null,
    requires_caregiver: toBool(data[40]),
    needs_daily_assistance: toBool(data[41]),
    priority_needs_other: Array.isArray(data[42]) && data[42].includes('Other') ? nullIfBlank(data['42-other']) : null,
  };

  const emergencyContact = {
    full_name: sanitizeString(data[43], { maxLength: 160 }),
    relationship: data[44],
    phone_e164: toE164Phone(data[45]),
    alt_phone_e164: toE164Phone(data[46]) || null,
    complete_address: sanitizeString(data[47], { multiline: true, maxLength: 600 }),
    copied_from_rep: Boolean(isRep && data[2] && data[43] === data[2]),
  };

  const federationParticipation = {
    is_association_member: toBool(data[48]),
    association_name: data[48] === 'Yes' ? nullIfBlank(data[49]) : null,
    interested_in_volunteering: toBool(data[50]),
    interested_as_officer: toBool(data[51]),
    federation_interest_other: Array.isArray(data[52]) && data[52].includes('Other') ? nullIfBlank(data['52-other']) : null,
    additional_comments: nullIfBlank(data[53]),
  };

  const consentRecord = {
    agreed: data[54] === 'agree',
    declaration_version: DECLARATION_VERSION,
    declaration_sha256: declarationSha256,
    declaration_language: language === 'en' ? 'en' : 'ceb',
    actor_role: data[1],
  };

  const junctions = {
    application_disability_types: Array.isArray(data[23]) ? [...data[23]] : [],
    application_functional_limitations: Array.isArray(data[25]) ? [...data[25]] : [],
    application_assistive_devices: Array.isArray(data[26]) ? [...data[26]] : [],
    application_livelihood_interests: Array.isArray(data[35]) ? [...data[35]] : [],
    application_health_interests: Array.isArray(data[39]) ? [...data[39]] : [],
    application_priority_needs: Array.isArray(data[42]) ? [...data[42]] : [],
    application_federation_interests: Array.isArray(data[52]) ? [...data[52]] : [],
  };

  return {
    member,
    memberContact,
    representativeContact,
    representative,
    address,
    application,
    disabilityProfile,
    socioeconomicProfile,
    healthSupportProfile,
    emergencyContact,
    federationParticipation,
    consentRecord,
    junctions,
    notificationRouting: resolveNotificationTargets({
      member,
      memberContact,
      representativeContact,
      application,
    }),
  };
}

/**
 * Determine safe notification delivery channels (phone-first SMS, representative fallback,
 * optional email, or explicit no-channel queue for barangay/in-person assistance).
 */
export function resolveNotificationTargets({ member, memberContact, representativeContact, application }) {
  const targets = [];
  const smsPhone = memberContact?.phone_e164 || representativeContact?.phone_e164 || null;
  const smsOwner = memberContact?.phone_e164 ? memberContact.owner_type : representativeContact?.phone_e164 ? 'representative' : null;
  const emailAddr = memberContact?.email || representativeContact?.email || null;
  const emailOwner = memberContact?.email ? memberContact.owner_type : representativeContact?.email ? 'representative' : null;

  if (smsPhone) {
    targets.push({
      channel: 'sms',
      owner: smsOwner,
      destination: smsPhone,
      destinationMasked: maskDestination(smsPhone, 'sms'),
      language: application.submission_language,
    });
  }
  if (emailAddr) {
    targets.push({
      channel: 'email',
      owner: emailOwner,
      destination: emailAddr,
      destinationMasked: maskDestination(emailAddr, 'email'),
      language: application.submission_language,
    });
  }
  if (targets.length === 0) {
    targets.push({
      channel: 'none',
      owner: 'member',
      destination: null,
      destinationMasked: null,
      language: application.submission_language,
      note: 'No mobile number or email provided; follow up via barangay focal person or municipal PWD desk.',
    });
  }
  return {
    recipientFirstName: member.first_name,
    applicationRef: application.application_ref,
    targets,
  };
}

/**
 * Build parameterized PostgreSQL INSERT statements ($1, $2...) for transactional execution
 * with pg / Neon / Supabase / Vercel Postgres. Never concatenates untrusted strings into SQL.
 */
export function buildParameterizedInsertPlan(records) {
  const plan = [
    {
      step: 'insert_member',
      sql: `INSERT INTO members (last_name, first_name, middle_name, suffix, sex, date_of_birth, civil_status, citizenship, citizenship_other, preferred_language)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING member_id`,
      params: [
        records.member.last_name,
        records.member.first_name,
        records.member.middle_name,
        records.member.suffix,
        records.member.sex,
        records.member.date_of_birth,
        records.member.civil_status,
        records.member.citizenship,
        records.member.citizenship_other,
        records.member.preferred_language,
      ],
    },
    {
      step: 'insert_member_contact',
      sql: `INSERT INTO contact_points (owner_type, phone_e164, alt_phone_e164, email, no_phone_declared, is_shared_number, sms_opt_in, email_opt_in)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING contact_id`,
      params: [
        records.memberContact.owner_type,
        records.memberContact.phone_e164,
        records.memberContact.alt_phone_e164,
        records.memberContact.email,
        records.memberContact.no_phone_declared,
        records.memberContact.is_shared_number,
        records.memberContact.sms_opt_in,
        records.memberContact.email_opt_in,
      ],
    },
  ];

  if (records.representative && records.representativeContact) {
    plan.push({
      step: 'insert_representative_contact',
      sql: `INSERT INTO contact_points (owner_type, phone_e164, alt_phone_e164, email, no_phone_declared, is_shared_number, sms_opt_in, email_opt_in)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING contact_id`,
      params: [
        records.representativeContact.owner_type,
        records.representativeContact.phone_e164,
        records.representativeContact.alt_phone_e164,
        records.representativeContact.email,
        records.representativeContact.no_phone_declared,
        records.representativeContact.is_shared_number,
        records.representativeContact.sms_opt_in,
        records.representativeContact.email_opt_in,
      ],
    });
    plan.push({
      step: 'insert_representative',
      sql: `INSERT INTO representatives (full_name, relationship, contact_id, complete_address)
            VALUES ($1,$2,$3,$4) RETURNING representative_id`,
      params: [
        records.representative.full_name,
        records.representative.relationship,
        '$representative_contact_id',
        records.representative.complete_address,
      ],
    });
  }

  plan.push(
    {
      step: 'insert_member_address',
      sql: `INSERT INTO member_addresses (member_id, residential_address, barangay_name, municipality, province)
            VALUES ($1,$2,$3,$4,$5) RETURNING address_id`,
      params: [
        '$member_id',
        records.address.residential_address,
        records.address.barangay_name,
        records.address.municipality,
        records.address.province,
      ],
    },
    {
      step: 'insert_application',
      sql: `INSERT INTO membership_applications (application_ref, idempotency_key, applicant_role, member_id, representative_id, member_contact_id, address_id, status, submission_language, source_channel)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING application_id`,
      params: [
        records.application.application_ref,
        records.application.idempotency_key,
        records.application.applicant_role,
        '$member_id',
        records.representative ? '$representative_id' : null,
        '$member_contact_id',
        '$address_id',
        records.application.status,
        records.application.submission_language,
        records.application.source_channel,
      ],
    },
    {
      step: 'insert_disability_profile',
      sql: `INSERT INTO application_disability_profiles (application_id, has_valid_pwd_id, disability_classification, cause_of_disability, disability_type_other, functional_limit_other, assistive_device_other)
            VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      params: [
        '$application_id',
        records.disabilityProfile.has_valid_pwd_id,
        records.disabilityProfile.disability_classification,
        records.disabilityProfile.cause_of_disability,
        records.disabilityProfile.disability_type_other,
        records.disabilityProfile.functional_limit_other,
        records.disabilityProfile.assistive_device_other,
      ],
    },
    {
      step: 'insert_socioeconomic_profile',
      sql: `INSERT INTO application_socioeconomic_profiles (application_id, highest_education, currently_studying, school_institution, employment_status, occupation, employer_or_business, monthly_household_income, skills_and_licenses, livelihood_interest_other, interested_in_training)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      params: [
        '$application_id',
        records.socioeconomicProfile.highest_education,
        records.socioeconomicProfile.currently_studying,
        records.socioeconomicProfile.school_institution,
        records.socioeconomicProfile.employment_status,
        records.socioeconomicProfile.occupation,
        records.socioeconomicProfile.employer_or_business,
        records.socioeconomicProfile.monthly_household_income,
        records.socioeconomicProfile.skills_and_licenses,
        records.socioeconomicProfile.livelihood_interest_other,
        records.socioeconomicProfile.interested_in_training,
      ],
    },
    {
      step: 'insert_health_support_profile',
      sql: `INSERT INTO application_health_support_profiles (application_id, undergoes_therapy, therapy_type, therapy_type_other, health_interest_other, requires_caregiver, needs_daily_assistance, priority_needs_other)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      params: [
        '$application_id',
        records.healthSupportProfile.undergoes_therapy,
        records.healthSupportProfile.therapy_type,
        records.healthSupportProfile.therapy_type_other,
        records.healthSupportProfile.health_interest_other,
        records.healthSupportProfile.requires_caregiver,
        records.healthSupportProfile.needs_daily_assistance,
        records.healthSupportProfile.priority_needs_other,
      ],
    },
    {
      step: 'insert_emergency_contact',
      sql: `INSERT INTO application_emergency_contacts (application_id, full_name, relationship, phone_e164, alt_phone_e164, complete_address, copied_from_rep)
            VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      params: [
        '$application_id',
        records.emergencyContact.full_name,
        records.emergencyContact.relationship,
        records.emergencyContact.phone_e164,
        records.emergencyContact.alt_phone_e164,
        records.emergencyContact.complete_address,
        records.emergencyContact.copied_from_rep,
      ],
    },
    {
      step: 'insert_federation_participation',
      sql: `INSERT INTO application_federation_participation (application_id, is_association_member, association_name, interested_in_volunteering, interested_as_officer, federation_interest_other, additional_comments)
            VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      params: [
        '$application_id',
        records.federationParticipation.is_association_member,
        records.federationParticipation.association_name,
        records.federationParticipation.interested_in_volunteering,
        records.federationParticipation.interested_as_officer,
        records.federationParticipation.federation_interest_other,
        records.federationParticipation.additional_comments,
      ],
    },
    {
      step: 'insert_consent_record',
      sql: `INSERT INTO consent_records (application_id, agreed, declaration_version, declaration_sha256, declaration_language, actor_role)
            VALUES ($1,$2,$3,$4,$5,$6)`,
      params: [
        '$application_id',
        records.consentRecord.agreed,
        records.consentRecord.declaration_version,
        records.consentRecord.declaration_sha256,
        records.consentRecord.declaration_language,
        records.consentRecord.actor_role,
      ],
    }
  );

  const junctionCols = {
    application_disability_types: 'disability_type',
    application_functional_limitations: 'limitation',
    application_assistive_devices: 'device_name',
    application_livelihood_interests: 'livelihood_option',
    application_health_interests: 'area_of_interest',
    application_priority_needs: 'priority_need',
    application_federation_interests: 'area_of_interest',
  };

  for (const [table, col] of Object.entries(junctionCols)) {
    const items = records.junctions[table] || [];
    if (items.length) {
      plan.push({
        step: `insert_${table}`,
        sql: `INSERT INTO ${table} (application_id, ${col}) SELECT $1, unnest($2::text[])`,
        params: ['$application_id', items],
      });
    }
  }

  return plan;
}

export function verifyAllSourceQuestionsMapped() {
  const missing = questions.map((q) => q.id).filter((id) => !FIELD_TO_SQL_MAP[id]);
  return { total: questions.length, mapped: questions.length - missing.length, missing };
}
