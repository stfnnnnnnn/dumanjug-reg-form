# Security and privacy — current boundaries

> Current baseline: V8 startup follow-up (2026-12-14). Earlier entries below are historical evidence, not active instructions.

Use fictional data only, including API previews. The client keeps answers in memory; no actual submission or persistent storage. Dry-run API handlers and proposed schema are present, but no live database adapter, authentication or real notification provider. V8 nonce CSP is in `proxy.js`, not `next.config.mjs`; the latter sets other security headers. Do not relax CSP to repair hydration. Current helper tests passed but do not certify security, privacy compliance or live API authorization. In-process rate limits, origin checks, body-size handling, reference placeholder and notification preview need production review; missing Origin is accepted by the helper, not proof of authentication. Notification preview may return contact destinations. Notification templates omit the designated sensitive disability, medical, income and emergency-contact details by design, but can contain names, application references and membership-related context; they are not PII-free and still require recipient authorization and privacy review. Before live processing require approved privacy/representative authorization, access control, retention, actual transaction/idempotency, secure deployment and independent review. No real data in logs or graph indexes.

### Current CSP and hydration (V8)
- Document requests receive a fresh nonce through `proxy.js`; the root route is dynamically rendered so Next.js can use that nonce.
- `script-src` uses a nonce and `strict-dynamic`, with no script `unsafe-inline`. Development mode additionally permits `unsafe-eval`; the policy currently permits `unsafe-inline` for styles, not scripts.
- `next.config.mjs` sets HSTS, frame denial, nosniff and other response headers. These declarations are not a fresh runtime security test.
- Evidence: [V7 verification and V8 follow-up](../docs/verification-v7.md), [V8 verification](../docs/verification-v8.md). A fresh localhost runtime/header review remains pending.

## Historical records (V1–V8)

Restored from the supplied `security(1).md`, with V7 header and notification wording clarified against the current source. Earlier test observations and blockers are version-specific. No legal compliance certification, live security audit or new runtime verification is implied.

### Initial controls and V2
Reference: RA 10173, https://privacy.gov.ph/data-privacy-act/ (reviewed 2026-12-13), especially definitions, processing principles, sensitive information and safeguards. Disability/health-related data requires appropriate lawful processing and safeguards; consult federation privacy officer for actual obligations. This is not a legal compliance certification.

Demo controls: fictional-data warning; no remote requests, storage, passwords, documents or actual submission; values escaped before HTML interpolation; demo reference generated locally; answers cleared on completion or confirmed explicit reset. Refresh/close loses state. Browser tests observe zero HTTP requests. Do not use real data even locally. Threat review: DOM injection (escaping tests); shared contact disclosure (requires production consent/verification), representative impersonation (authority pending), reference enumeration (no lookup exists; future auth/rate limits), sensitive logs and graph indexing (never index applicant data), upload malware (not implemented), insecure persistence (not implemented), dependency supply chain (Next installation/audit blocked). Production gate: lawful basis/notice, data minimization, access controls, retention/deletion, transport/storage security, backups, incident handling, privacy assessment, actual auth and API tests. No independent security auditor or full penetration test.

V2: separate in-memory practice state from demo draft; sample fill uses fictional names and no-phone route, nothing sent. Pause/resume is within the current tab only (no localStorage or sessionStorage). Completion and reset clear active answer data; practice exit restores prior draft. Sample reference is not a real member identifier. Tests observed no HTTP(S) requests, not a production privacy/security audit. Copy applies only to demo reference, not applicant data.


### V3 update — 2026-12-13
V3: PDF explicitly contains sensitive personal, health, financial, emergency contact and disability fields. Demo does not transmit or persist them. Fictional inputs only. Real processing and privacy/legal approval required. No-phone exceptions and email optional require policy confirmation. Review representative authority and protection of third-party contacts before backend work.


### V4 update — 2026-12-13
V4: Hidden branch data and obsolete Other details are removed from the in-memory draft when parent answers change. Tests cover re-opening hidden fields and absence of stale data in review. No new persistence or real data handling.

### V6 update — 2026-12-13
V6: New reuse shortcuts copy strictly in-memory within the active draft only after explicit user click, clearing Q54 consent when answers change. Static verification confirmed zero `localStorage`, `sessionStorage`, `fetch`, `XMLHttpRequest`, or external asset URLs in `preview/index.html`. Added explicit `escapeHTML` unit test in `tests/flow.test.mjs`.

### V7 update — 2026-12-14
Added `lib/security.mjs` (allowlist sanitization, control-char stripping, max lengths, prototype-pollution protection, E.164 phone normalization, CRLF email header-injection blocking, origin validation, rate limiting, PII-redacted audit logs), `next.config.mjs` security headers (HSTS, X-Frame-Options, nosniff; CSP is now in `proxy.js` under V8), parameterized SQL insert plans (`lib/backend-mapper.mjs`), notification safeguards intended to exclude designated sensitive fields under RA 10173 (not PII-free) (`lib/notifications.mjs`), and `tests/security-backend.test.mjs`.

### V8 update — 2026-12-14
Next.js document routes use a fresh nonce in `proxy.js` so framework hydration scripts execute under a strict `script-src` policy; script `'unsafe-inline'` is not enabled. The root route is dynamically rendered to let Next.js attach the request nonce.
