# Interface contracts — dry-run only

> Current baseline: V8 startup follow-up (2026-12-14). Earlier entries below are historical evidence, not active instructions.

| Method/path | Actual contract | Limitation |
|---|---|---|
| `POST /api/applications` | JSON answers/language; optional `idempotency-key`; validation, rate limit, origin check, SQL plan, mock notification metadata; 201 on successful dry run | No DB write, no idempotency enforcement by persistent store; `DATABASE_URL` changes mode label only |
| `GET /api/applications/[reference]/status` | Checks reference format/rate limit; valid format returns a `submitted` placeholder | Not a record lookup, not authenticated; do not expose as live tracking |
| `POST /api/notifications/preview` | JSON `answers`, optional `language` and `eventType`; generates outbox preview | No delivery; preview may include contact destination information; fictional data only |

No client submission wiring or actual membership tracking. Server errors and field validations are implemented in route handlers and `lib/security.mjs`; inspect code before claiming exact complete contract. `docs/database-and-backend.md` is the implementation guide. API integration tests on served Next runtime remain pending.

## Historical records (preserved)

### Interface contracts
No API endpoints, live authentication, data transmission, SMS, or Google Form integration implemented. Client functions in lib/demo.mjs: initial(), stepsFor(role), validate(step,data), normalizePhone(value), displayContact(data), escapeHTML(value), mount(root) -> cleanup. Demo confirmation produces random browser-local reference, not a lookup token. Future submission and tracking contracts need server validation, authorization, rate limiting, deduplication, error schema, idempotency, privacy notice and approved storage. No live integration until owner approval.

V2: no external APIs or submission routes. Browser clipboard optional for fictional reference only, with manual-copy fallback. No HTTP requests during tested scenarios.


## V3 update — 2026-12-13
V3: no remote API. Source schema is local; errorsFor(step,data), activeQuestions(data), stepsFor(data), sampleData(role). No real reference number issued. The declaration selection is a demo interaction, not an authorization record.

## V7 update — 2026-12-14
Defined Next.js App Router API contracts (`POST /api/applications`, `GET /api/applications/[reference]/status`, `POST /api/notifications/preview`) backed by `lib/security.mjs`, `lib/backend-mapper.mjs`, and `lib/notifications.mjs`. All routes default to dry-run (`mock`) mode with zero external network calls until approved database and SMS/email credentials are wired. See `docs/database-and-backend.md`.
