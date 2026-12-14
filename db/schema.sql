-- =============================================================================
-- Dumanjug Federation of Persons with Disabilities (Cebu, Philippines)
-- Membership Registration Database Schema (PostgreSQL 15+)
-- Version: V7 (aligned to 54-question source form & RA 10173 privacy boundaries)
-- =============================================================================
-- Key architectural invariants:
--   1. Opaque UUID primary keys + non-sequential public reference codes.
--      Phone numbers are NEVER unique member identifiers (shared family numbers
--      and no-phone community members are first-class citizens).
--   2. Strict separation between: Member (Q8-Q15), Representative (Q2-Q7),
--      Contact Points (Q4-Q6, Q16-Q18), Emergency Contact (Q43-Q47), and
--      Application Submission (Q1-Q54).
--   3. Separate junction tables for Q39 (health/support interests) and Q52
--      (federation participation interests) — never merged without policy approval.
--   4. Transactional notification outbox (SMS + Email) designed so sensitive
--      disability, health, and household income fields are NEVER written into
--      outbound notification payloads.
--   5. RA 10173 (Data Privacy Act of 2012) readiness: versioned consent hash,
--      purpose tracking, retention timestamps, anonymization fields, and
--      metadata-only audit logs.
-- =============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. ENUMERATED TYPES
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE applicant_role_enum AS ENUM ('member', 'caregiver', 'relative');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE application_status_enum AS ENUM (
    'submitted',
    'under_review',
    'needs_clarification',
    'approved',
    'declined',
    'withdrawn'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE contact_channel_enum AS ENUM ('sms', 'email', 'none');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE contact_owner_enum AS ENUM ('member', 'representative', 'family_shared', 'emergency');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE notification_status_enum AS ENUM (
    'pending',
    'queued',
    'sent',
    'delivered',
    'failed',
    'skipped_no_channel'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE staff_role_enum AS ENUM (
    'federation_encoder',
    'federation_reviewer',
    'privacy_officer',
    'admin'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- 2. REFERENCE / LOOKUP TABLES (37 Dumanjug Barangays + Controlled Vocabularies)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ref_barangays (
  barangay_code      VARCHAR(16) PRIMARY KEY,
  name               VARCHAR(100) NOT NULL UNIQUE,
  municipality       VARCHAR(80)  NOT NULL DEFAULT 'Dumanjug',
  province           VARCHAR(80)  NOT NULL DEFAULT 'Cebu',
  is_active          BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS ref_lookup_options (
  category           VARCHAR(40)  NOT NULL,
  canonical_value    VARCHAR(120) NOT NULL,
  label_en           VARCHAR(160) NOT NULL,
  label_ceb          VARCHAR(160) NOT NULL,
  sort_order         SMALLINT     NOT NULL DEFAULT 0,
  is_active          BOOLEAN      NOT NULL DEFAULT TRUE,
  PRIMARY KEY (category, canonical_value)
);

-- -----------------------------------------------------------------------------
-- 3. STAFF USERS (RBAC for Review & Approval Workflow — Separate from Applicants)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS staff_users (
  staff_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email              VARCHAR(254) NOT NULL UNIQUE,
  full_name          VARCHAR(160) NOT NULL,
  role               staff_role_enum NOT NULL,
  barangay_scope     VARCHAR(16) REFERENCES ref_barangays(barangay_code),
  is_active          BOOLEAN NOT NULL DEFAULT TRUE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 4. MEMBERS (Opaque Identity — Q8..Q15 + Future Unified PWD ID Link Hook)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS members (
  member_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  public_member_code VARCHAR(32) UNIQUE,
  -- Q8..Q15
  last_name          VARCHAR(100) NOT NULL CHECK (char_length(trim(last_name)) > 0),
  first_name         VARCHAR(100) NOT NULL CHECK (char_length(trim(first_name)) > 0),
  middle_name        VARCHAR(100),
  suffix             VARCHAR(24)  NOT NULL DEFAULT 'None',
  sex                VARCHAR(24)  NOT NULL CHECK (sex IN ('Male', 'Female', 'Intersex')),
  date_of_birth      DATE         NOT NULL CHECK (date_of_birth >= DATE '1900-01-01' AND date_of_birth <= CURRENT_DATE),
  civil_status       VARCHAR(32)  NOT NULL,
  citizenship        VARCHAR(40)  NOT NULL DEFAULT 'Filipino',
  citizenship_other  VARCHAR(100),
  -- Optional future hook for municipal unified PWD ID (remains NULL until approved)
  external_pwd_id_ref VARCHAR(64),
  preferred_language VARCHAR(8)   NOT NULL DEFAULT 'ceb' CHECK (preferred_language IN ('ceb', 'en')),
  -- Privacy / retention lifecycle (RA 10173)
  retention_until    TIMESTAMPTZ,
  anonymized_at      TIMESTAMPTZ,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CHECK (citizenship <> 'Other' OR (citizenship_other IS NOT NULL AND char_length(trim(citizenship_other)) > 0))
);

CREATE INDEX IF NOT EXISTS idx_members_name_dob ON members (lower(last_name), lower(first_name), date_of_birth);

-- -----------------------------------------------------------------------------
-- 5. CONTACT POINTS (Shared-Phone Safe; Supports No-Phone & Optional Email)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_points (
  contact_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_type         contact_owner_enum NOT NULL,
  phone_e164         VARCHAR(16)  CHECK (phone_e164 IS NULL OR phone_e164 ~ '^\+639[0-9]{9}$'),
  alt_phone_e164     VARCHAR(16)  CHECK (alt_phone_e164 IS NULL OR alt_phone_e164 ~ '^\+639[0-9]{9}$'),
  email              VARCHAR(254) CHECK (email IS NULL OR email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  no_phone_declared  BOOLEAN      NOT NULL DEFAULT FALSE,
  is_shared_number   BOOLEAN      NOT NULL DEFAULT FALSE,
  sms_opt_in         BOOLEAN      NOT NULL DEFAULT TRUE,
  email_opt_in       BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CHECK (phone_e164 IS NOT NULL OR no_phone_declared = TRUE)
);

CREATE INDEX IF NOT EXISTS idx_contact_points_phone ON contact_points (phone_e164) WHERE phone_e164 IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_contact_points_email ON contact_points (lower(email)) WHERE email IS NOT NULL;

-- -----------------------------------------------------------------------------
-- 6. REPRESENTATIVES (Conditional Q2..Q7 when Q1 in ('caregiver', 'relative'))
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS representatives (
  representative_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name          VARCHAR(160) NOT NULL CHECK (char_length(trim(full_name)) > 0),
  relationship       VARCHAR(64)  NOT NULL,
  contact_id         UUID         NOT NULL REFERENCES contact_points(contact_id) ON DELETE RESTRICT,
  complete_address   TEXT         NOT NULL CHECK (char_length(trim(complete_address)) > 0),
  authority_verified BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 7. RESIDENTIAL ADDRESSES (Q19..Q20)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS member_addresses (
  address_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id           UUID        NOT NULL REFERENCES members(member_id) ON DELETE CASCADE,
  residential_address TEXT        NOT NULL CHECK (char_length(trim(residential_address)) > 0),
  barangay_name       VARCHAR(100) NOT NULL REFERENCES ref_barangays(name) ON UPDATE CASCADE,
  municipality        VARCHAR(80)  NOT NULL DEFAULT 'Dumanjug',
  province            VARCHAR(80)  NOT NULL DEFAULT 'Cebu',
  is_current          BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_member_addresses_member ON member_addresses (member_id) WHERE is_current = TRUE;
CREATE INDEX IF NOT EXISTS idx_member_addresses_barangay ON member_addresses (barangay_name);

-- -----------------------------------------------------------------------------
-- 8. MEMBERSHIP APPLICATIONS (Core Workflow Entity — Q1 + Lifecycle + Idempotency)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS membership_applications (
  application_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_ref       VARCHAR(24) NOT NULL UNIQUE,
  idempotency_key       VARCHAR(128) UNIQUE,
  applicant_role        applicant_role_enum NOT NULL,
  member_id             UUID NOT NULL REFERENCES members(member_id) ON DELETE RESTRICT,
  representative_id     UUID REFERENCES representatives(representative_id) ON DELETE RESTRICT,
  member_contact_id     UUID NOT NULL REFERENCES contact_points(contact_id) ON DELETE RESTRICT,
  address_id            UUID NOT NULL REFERENCES member_addresses(address_id) ON DELETE RESTRICT,
  status                application_status_enum NOT NULL DEFAULT 'submitted',
  submission_language   VARCHAR(8) NOT NULL DEFAULT 'ceb' CHECK (submission_language IN ('ceb', 'en')),
  source_channel        VARCHAR(32) NOT NULL DEFAULT 'web_portal',
  -- Staff review fields (never auto-approved on submission)
  reviewed_by_staff_id  UUID REFERENCES staff_users(staff_id),
  reviewed_at           TIMESTAMPTZ,
  review_notes          TEXT,
  submitted_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (applicant_role = 'member' AND representative_id IS NULL) OR
    (applicant_role IN ('caregiver', 'relative') AND representative_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_applications_status ON membership_applications (status, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_member ON membership_applications (member_id);

-- -----------------------------------------------------------------------------
-- 9. SENSITIVE DOMAIN PROFILES (Separated for Least-Privilege Access & RA 10173)
-- -----------------------------------------------------------------------------

-- 9a. Disability Profile (Q21, Q22, Q24 + Q23/Q25/Q26 Other details)
CREATE TABLE IF NOT EXISTS application_disability_profiles (
  application_id             UUID PRIMARY KEY REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  has_valid_pwd_id           VARCHAR(40) NOT NULL CHECK (has_valid_pwd_id IN ('Yes', 'No', 'Application in Process')),
  disability_classification  VARCHAR(48) NOT NULL CHECK (disability_classification IN ('Apparent (Visible)', 'Non-apparent (Invisible)')),
  cause_of_disability        VARCHAR(48) NOT NULL,
  disability_type_other      VARCHAR(200),
  functional_limit_other     VARCHAR(200),
  assistive_device_other     VARCHAR(200),
  updated_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9b. Multi-select Junction Tables (Q23, Q25, Q26, Q35, Q39, Q42, Q52)
CREATE TABLE IF NOT EXISTS application_disability_types (
  application_id   UUID NOT NULL REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  disability_type  VARCHAR(120) NOT NULL,
  PRIMARY KEY (application_id, disability_type)
);

CREATE TABLE IF NOT EXISTS application_functional_limitations (
  application_id   UUID NOT NULL REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  limitation       VARCHAR(120) NOT NULL,
  PRIMARY KEY (application_id, limitation)
);

CREATE TABLE IF NOT EXISTS application_assistive_devices (
  application_id   UUID NOT NULL REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  device_name      VARCHAR(120) NOT NULL,
  PRIMARY KEY (application_id, device_name)
);

-- 9c. Education, Employment & Livelihood Profile (Q27..Q36)
CREATE TABLE IF NOT EXISTS application_socioeconomic_profiles (
  application_id             UUID PRIMARY KEY REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  highest_education          VARCHAR(80)  NOT NULL,
  currently_studying         BOOLEAN      NOT NULL,
  school_institution         VARCHAR(200),
  employment_status          VARCHAR(64)  NOT NULL,
  occupation                 VARCHAR(160),
  employer_or_business       VARCHAR(200),
  monthly_household_income   VARCHAR(64)  NOT NULL,
  skills_and_licenses        TEXT,
  livelihood_interest_other  VARCHAR(200),
  interested_in_training     BOOLEAN      NOT NULL,
  updated_at                 TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  -- Enforce conditional branch invariants (V4/V7)
  CHECK (currently_studying = TRUE OR school_institution IS NULL),
  CHECK (employment_status NOT IN ('Unemployed', 'Retired') OR (occupation IS NULL AND employer_or_business IS NULL))
);

CREATE TABLE IF NOT EXISTS application_livelihood_interests (
  application_id     UUID NOT NULL REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  livelihood_option  VARCHAR(120) NOT NULL,
  PRIMARY KEY (application_id, livelihood_option)
);

-- 9d. Health, Therapy & Daily Support Profile (Q37..Q42)
CREATE TABLE IF NOT EXISTS application_health_support_profiles (
  application_id           UUID PRIMARY KEY REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  undergoes_therapy        BOOLEAN NOT NULL,
  therapy_type             VARCHAR(80),
  therapy_type_other       VARCHAR(200),
  health_interest_other    VARCHAR(200),
  requires_caregiver       BOOLEAN NOT NULL,
  needs_daily_assistance   BOOLEAN NOT NULL,
  priority_needs_other     VARCHAR(200),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (undergoes_therapy = TRUE OR (therapy_type IS NULL AND therapy_type_other IS NULL)),
  CHECK (therapy_type IS DISTINCT FROM 'Other' OR (therapy_type_other IS NOT NULL AND char_length(trim(therapy_type_other)) > 0))
);

CREATE TABLE IF NOT EXISTS application_health_interests (
  application_id   UUID NOT NULL REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  area_of_interest VARCHAR(120) NOT NULL,
  PRIMARY KEY (application_id, area_of_interest)
);

CREATE TABLE IF NOT EXISTS application_priority_needs (
  application_id   UUID NOT NULL REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  priority_need    VARCHAR(120) NOT NULL,
  PRIMARY KEY (application_id, priority_need)
);

-- 9e. Emergency Contact (Q43..Q47 — Protected Third-Party Data)
CREATE TABLE IF NOT EXISTS application_emergency_contacts (
  application_id     UUID PRIMARY KEY REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  full_name          VARCHAR(160) NOT NULL CHECK (char_length(trim(full_name)) > 0),
  relationship       VARCHAR(64)  NOT NULL,
  phone_e164         VARCHAR(16)  NOT NULL CHECK (phone_e164 ~ '^\+639[0-9]{9}$'),
  alt_phone_e164     VARCHAR(16)  CHECK (alt_phone_e164 IS NULL OR alt_phone_e164 ~ '^\+639[0-9]{9}$'),
  complete_address   TEXT         NOT NULL CHECK (char_length(trim(complete_address)) > 0),
  copied_from_rep    BOOLEAN      NOT NULL DEFAULT FALSE,
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 9f. Federation Participation (Q48..Q53 — Q52 kept distinct from Q39)
CREATE TABLE IF NOT EXISTS application_federation_participation (
  application_id             UUID PRIMARY KEY REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  is_association_member      BOOLEAN NOT NULL,
  association_name           VARCHAR(200),
  interested_in_volunteering BOOLEAN NOT NULL,
  interested_as_officer      BOOLEAN NOT NULL,
  federation_interest_other  VARCHAR(200),
  additional_comments        TEXT,
  updated_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (is_association_member = TRUE OR association_name IS NULL)
);

CREATE TABLE IF NOT EXISTS application_federation_interests (
  application_id   UUID NOT NULL REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  area_of_interest VARCHAR(120) NOT NULL,
  PRIMARY KEY (application_id, area_of_interest)
);

-- -----------------------------------------------------------------------------
-- 10. CONSENT & DECLARATION RECORDS (Q54 — RA 10173 Lawful Processing Evidence)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS consent_records (
  consent_id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id          UUID NOT NULL REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  agreed                  BOOLEAN NOT NULL CHECK (agreed = TRUE),
  declaration_version     VARCHAR(32) NOT NULL DEFAULT 'dumanjug-pwd-v1',
  declaration_sha256      CHAR(64) NOT NULL,
  declaration_language    VARCHAR(8) NOT NULL CHECK (declaration_language IN ('ceb', 'en')),
  actor_role              applicant_role_enum NOT NULL,
  recorded_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  withdrawn_at            TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_consent_one_active_per_app
  ON consent_records (application_id) WHERE withdrawn_at IS NULL;

-- -----------------------------------------------------------------------------
-- 11. NOTIFICATION OUTBOX (SMS + Email — Zero Sensitive Health Data Allowed)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notification_outbox (
  notification_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id      UUID NOT NULL REFERENCES membership_applications(application_id) ON DELETE CASCADE,
  event_type          VARCHAR(48) NOT NULL CHECK (
    event_type IN ('application_received', 'status_under_review', 'additional_info_needed', 'membership_approved', 'membership_declined')
  ),
  channel             contact_channel_enum NOT NULL,
  recipient_contact_id UUID REFERENCES contact_points(contact_id) ON DELETE SET NULL,
  destination_masked  VARCHAR(120),
  language            VARCHAR(8) NOT NULL DEFAULT 'ceb' CHECK (language IN ('ceb', 'en')),
  template_key        VARCHAR(64) NOT NULL,
  -- Safe non-sensitive variables ONLY (first_name, application_ref, status_label)
  template_vars       JSONB NOT NULL DEFAULT '{}'::jsonb,
  idempotency_key     VARCHAR(128) NOT NULL UNIQUE,
  status              notification_status_enum NOT NULL DEFAULT 'pending',
  provider_name       VARCHAR(40),
  provider_message_id VARCHAR(128),
  attempt_count       SMALLINT NOT NULL DEFAULT 0 CHECK (attempt_count >= 0 AND attempt_count <= 10),
  last_error_code     VARCHAR(64),
  next_attempt_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_outbox_due
  ON notification_outbox (status, next_attempt_at)
  WHERE status IN ('pending', 'failed');

-- -----------------------------------------------------------------------------
-- 12. METADATA-ONLY AUDIT LOGS (No Raw PII / Health Data Stored Here)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  audit_id           BIGSERIAL PRIMARY KEY,
  actor_type         VARCHAR(24) NOT NULL CHECK (actor_type IN ('applicant', 'staff', 'system')),
  actor_id           UUID,
  action             VARCHAR(64) NOT NULL,
  entity_type        VARCHAR(48) NOT NULL,
  entity_id          UUID NOT NULL,
  request_id         VARCHAR(64),
  metadata           JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs (entity_type, entity_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- 13. UPDATED_AT TRIGGER & LEAST-PRIVILEGE VIEWS
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'staff_users',
      'members',
      'contact_points',
      'representatives',
      'membership_applications',
      'application_disability_profiles',
      'application_socioeconomic_profiles',
      'application_health_support_profiles',
      'application_emergency_contacts',
      'application_federation_participation',
      'notification_outbox'
    ])
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- Non-sensitive operational queue view for front-desk / notification dispatch
CREATE OR REPLACE VIEW v_application_queue_summary AS
SELECT
  a.application_id,
  a.application_ref,
  a.status,
  a.applicant_role,
  a.submission_language,
  a.submitted_at,
  m.first_name,
  m.last_name,
  addr.barangay_name,
  cp.no_phone_declared,
  (cp.phone_e164 IS NOT NULL) AS has_sms_channel,
  (cp.email IS NOT NULL) AS has_email_channel
FROM membership_applications a
JOIN members m ON m.member_id = a.member_id
JOIN member_addresses addr ON addr.address_id = a.address_id
JOIN contact_points cp ON cp.contact_id = a.member_contact_id;

COMMIT;
