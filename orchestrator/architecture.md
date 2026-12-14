# Architecture — V8 observed and proposed

> Current baseline: V8 startup follow-up (2026-12-14). Earlier entries below are historical evidence, not active instructions.

Current flow: Next server route `app/page.jsx` produces landing markup from `lib/landing.mjs` → `app/landing.jsx` hydrates and lazy imports `lib/demo.mjs` on first action → shared `lib/flow.mjs` provides conditional validation and data schema → in-memory demo/practice state and local reference. `app/style.css` and `lib/art.mjs` support presentation. Standalone generator produces `preview/index.html` using the shared modules. `proxy.js` adds nonce CSP to matched page requests.

Separately, V7 route handlers validate synthetic payloads and construct SQL/outbox plans; `db/schema.sql` and `db/seed-reference.sql` define intended PostgreSQL schema and 37 barangays. There is no database adapter or real delivery and no registration-to-API integration. Treat intended data design, runtime evidence and production approvals separately; see `orchestrator/api.md`, `orchestrator/security.md` and `docs/database-and-backend.md`.

## Historical records (preserved)

### Architecture
Current demo: Next page -> mount(root) -> in-memory state/validation and DOM UI; CSS shared. Standalone HTML generated directly from same source -> browser, no backend, no external requests, no persistence. Prior prototype in handoff/baseline-app. No Git repository history supplied. State model includes applicant role, member names, representative name when relevant, contact owner and phone/email, sample barangay, demo review flag. No disability diagnosis, ID numbers or upload collection. Proposed production boundaries: member record with opaque internal ID; distinct representative relationship and contact record (many members may share phone); application state, verification and approved audit/retention. Database, auth and municipal integration intentionally unresolved. Do not treat prototype model as production schema.

## V2 implementation
Next App Router client adapter calls `mount` in `lib/demo.mjs`. Pure model/validation in `lib/flow.mjs`, original SVG and icons in `lib/art.mjs`, shared styling in `app/style.css`. Standalone `scripts/build-demo.mjs` bundles the three explicit modules and CSS into single inline HTML, for offline review. In-memory demo and isolated practice state, no database or network. Keep `paused` draft separate from practice; restore when exiting. Browser runtime tests cover standalone; actual Next build unverified. No backend or external integration.


## V3 update — 2026-12-13
V3: One schema drives role/therapy branching, progress, review, validation and sample data. Separate in-memory practice and demo drafts. Native dialogs for pause, clear, section navigation and confirmation. No storage or API. Previous flow map superseded.


## V4 update — 2026-12-13
V4: Central schema when conditions accept a single parent value or a set of permitted values. activeQuestions controls rendering, validation, review and progress. pruneInactive removes hidden question values and obsolete Other text after edits and sample filling.

## V6 update — 2026-12-13
V6: Deduplicated `app/style.css` into a single-pass token stylesheet. Extended `lib/demo.mjs` with explicit reuse handlers (`REP_TO_EMERG_REL`, `reuse-rep-emergency`, `reuse-rep-phone`, `reuse-rep-address`, `reuse-member-address`, `reuse-interests`), live barangay option filtering over native `<select name="20">`, reactive multi-select badges, interactive step pills, and `<details>` collapsible review sections. Updated `scripts/build-demo.mjs` for multi-line ES imports.

## V7 update — 2026-12-14
Added backend mapping & persistence architecture (`db/schema.sql`, `db/seed-reference.sql`, `lib/security.mjs`, `lib/backend-mapper.mjs`, `lib/notifications.mjs`, `app/api/applications/route.js`, `app/api/applications/[reference]/status/route.js`, `app/api/notifications/preview/route.js`, `next.config.mjs`). Client demo remains strictly offline/in-memory until production approval.
