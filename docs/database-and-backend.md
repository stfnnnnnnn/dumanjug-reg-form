# Database Schema, Backend Mappings & Notification Readiness (V7)

## 1. PostgreSQL Schema (`db/schema.sql` & `db/seed-reference.sql`)
- **Engine target:** PostgreSQL 15+ (Neon, Supabase, Vercel Postgres, or self-hosted municipal PostgreSQL).
- **Identity & Privacy Architecture (RA 10173):**
  - Opaque UUID primary keys (`member_id`, `application_id`, `contact_id`) and non-sequential `application_ref` codes.
  - Phone numbers are **never** unique member keys (`contact_points` supports shared family phones, representative phones, optional email, and `no_phone_declared = TRUE`).
  - Sensitive disability, socioeconomic, health/therapy, and emergency contact tables are isolated in dedicated child tables linked by `application_id` for least-privilege staff access.
  - Q39 (`application_health_interests`) and Q52 (`application_federation_interests`) remain separate junction tables until stakeholders approve consolidation.
  - `consent_records` captures versioned consent text SHA-256 hash, language, actor role, timestamp, and withdrawal timestamp.
  - `audit_logs` records metadata-only events (zero raw PII, disability, health, or income values).
- **Reference Seed (`db/seed-reference.sql`):** Seeds all 37 Dumanjug barangays into `ref_barangays` (`DMJ-01` through `DMJ-37`).

## 2. Backend Mapping & API Contracts
- **`lib/security.mjs`:** Allowlist-based payload sanitizer (`sanitizeAndValidateSubmission`), prototype-pollution guard (`__proto__`, `constructor`, `prototype`), ASCII control-character stripping, field length caps, E.164 Philippine phone normalization (`+639XXXXXXXXX`), email CRLF header-injection blocking, origin check (`isAllowedOrigin`), rate-limiter interface (`createRateLimiter`), and metadata-only log redaction (`redactForAuditLog`).
- **`lib/backend-mapper.mjs`:**
  - `FIELD_TO_SQL_MAP`: 54/54 source question traceability (`Q1`–`Q54` -> exact SQL table and column).
  - `mapFormToDatabaseRecords(data, opts)`: produces normalized DTOs matching `db/schema.sql`.
  - `buildParameterizedInsertPlan(records)`: builds parameterized `$1..$N` PostgreSQL insert statements (zero string interpolation of user input).
- **`lib/notifications.mjs`:**
  - Bilingual (Bisaya + English) SMS & Email templates for `application_received`, `status_under_review`, `additional_info_needed`, and `membership_approved`.
  - Strict privacy rule: only `firstName` and `applicationRef` are permitted into outbound templates — disability, therapy, income, and third-party emergency details are structurally excluded.
  - Channel resolution: member SMS -> representative SMS fallback; optional member/representative email; graceful `skipped_no_channel` queue entry for no-phone/no-email community members.
  - Defaults strictly to `mock` dry-run until approved provider credentials (Semaphore/Twilio for PH SMS; Resend/SMTP for Email) are configured.
- **Next.js App Router Route Handlers:**
  - `POST /api/applications` (`app/api/applications/route.js`): origin check, rate limit, 64 KB payload cap, sanitization + 54-question schema validation, parameterized insert plan, transactional outbox preview, metadata-only audit summary.
  - `GET /api/applications/[reference]/status` (`app/api/applications/[reference]/status/route.js`): rate-limited reference format check (non-enumerating placeholder pending auth/verification policy).
  - `POST /api/notifications/preview` (`app/api/notifications/preview/route.js`): dry-run bilingual SMS/email preview.
- **Security Headers (`next.config.mjs`):** CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS, `poweredByHeader: false`.
