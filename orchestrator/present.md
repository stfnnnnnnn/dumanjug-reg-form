# Current state — V8 (2026-12-14)

## Current baseline
- V8: server-rendered landing (`app/page.jsx`, `app/landing.jsx`, `lib/landing.mjs`), lazy import/replay of first registration action, nonce CSP (`proxy.js`). V7 guided/whole-section pacing, 54-question schema, responsive UX, reuse shortcuts, bilingual content, motion and demo-only state are retained.
- V7 backend scaffolding: PostgreSQL 15+ DDL/seed, 54-question mapping, parameterized insert plans, security helpers, mock notification routing and three Next.js API handlers. No actual database transaction, real delivery, authentication or verified status lookup. Do not enter real data.
- Uploaded archive includes lockfile (Next 16.5.1, React/React DOM 19.3.1), Windows dependencies and a generated Next build. Git is initialized on `master`, no commits and all source untracked. The clean distribution omits generated dependencies/build and `.git` metadata; retain your own Git directory when applying documentation patch.

## Verification checkpoint
- Earlier V8 local record: 21/21 tests, standalone regeneration and Next build succeeded; rendered production landing observed. See `docs/verification-v7.md` V8 follow-up. Browser interaction and real-device/network tests pending.
- Current documentation-only reconciliation: Node 22.16.0/npm 10.9.2; `npm test` 21/21; `npm run demo` SHA-256 unchanged. See `docs/verification-v8.md` for actual checks and limitations. Do not treat the older npm DNS blocker as a current finding on the user's machine.
- Three staged skill directories and 87 archive entrypoints confirmed. Native agent invocation, full archive audit and Graphify availability/freshness are not verified here.

## Open work / next action
1. On local clean install, run `npm ci`, `npm run build`, `npm start`; exercise actual localhost landing hydration, first action, retry/error behavior, complete registration and responsive paths. Run standalone browser suites and retain new evidence separately from historical logs.
2. Review current guided/whole-section navigation, reuse shortcuts, conditional logic and confirmations on mobile; verify keyboard, reduced motion, screen reader and actual users. Native Dumanjug Cebuano review remains pending.
3. Obtain federation approval for proposed requiredness/contact changes, eligibility, representative authority, verified identity, retention, unified PWD ID integration and release/privacy policy.
4. Only with authorization, design and implement a real DB adapter/transactions, verified status/auth, consent handling, notification worker, secure persistence and deployment. Test against synthetic data first.

Latest documentation work: README startup instructions, renamed starter, master prompt routing, owner-document reconciliation, manifest and logs. No application feature changes. See `docs/WORKLOG.md` and `docs/CHANGELOG.md`. Earlier current-state snapshots are preserved in `docs/history/pre-documentation-reconciliation/present.md`.

## Documentation location update — 2026-12-14

The canonical project starter and all thirteen living owners now live under `orchestrator/`. Root agent entry points and supporting docs route to these paths; the restored milestone history below is retained. This is a documentation-only layout update, not a V9 application release. No new runtime tests or native agent/Graphify verification were performed. See [work log](../docs/WORKLOG.md).

## Development history — V3 to V8

The following entries restore the detailed milestone notes from the supplied `present(1).md`. They describe the state and evidence at each version, not the current state. In particular, the earlier missing-dependency/DNS blocker and lack of a production build were superseded by the recorded V8 local build; a fresh build and full browser regression remain pending. The historical V6/V7 runtime recommendations do not override the latest verification checkpoint above. No new application release or test run is implied by this documentation update.

### V3 — 2026-12-13
- Rebuilt the registration flow from the complete 22-page PDF, mapping all 54 question IDs and option sets. Self path skips representative fields; therapy type conditionally appears. Full-width responsive form, separate practice and demo, section navigation, inline validation, review/edit, agreement confirmation and demo completion. Use fictional data only.
- Verification: `npm test` 6/6; `python tests/browser.py` 4/4 scenarios including three complete manual applicant journeys at 1440, 390 and 320px plus practice isolation, review edit, validation recovery, keyboard selection, language switch and larger text/contrast at 320px. No HTTP requests or page errors observed. See [V3 verification](../docs/verification-v3.md).
- Next.js source shares the renderer; `npm run build` blocked by absent Next dependency, registry DNS EAI_AGAIN. Standalone HTML tested via Playwright set_content because local file navigation blocked by environment policy. Not a Next production build.
- Remaining: stakeholder approval for optional email/no-phone adaptations, native Cebuano review, assistive technology and real user testing, production privacy/security/identity, backend and approved processing, actual deployment. No live submissions. No native multi-agent runtime or Graphify available.
- Next action: stakeholder walkthrough using `preview/index.html`, verify adaptations, approve contact/identity and storage requirements, then build and test Next locally.


### V4 update — 2026-12-13
V4: Conditional disclosure audit implemented. Q29/Q49 show only after Yes; Q31/Q32 optional and only show for work statuses other than Unemployed/Retired. Q5/Q17/Q46/Q34/Q53 optional; optional controls no longer demand a none checkbox. Hidden answers and unselected Other text cleared immediately; excluded from validation, progress and review. Unit tests 10/10, browser scenarios 5/5 including 320px conditional toggles and cleanup. See [V4 verification](../docs/verification-v4.md). Production rules require stakeholder approval; Next build still unverified.

### V5 update
Interaction refinement implemented; see [V5 verification](../docs/verification-v5.md). Conditional questions and source coverage retained, motion preferences honored, explicit interest reuse added; standalone only, no real submissions or production build.

### V6 update — 2026-12-13
- Completed full V6 design, layout, interactivity, accessibility, reactivity, motion, and color upgrade (`app/style.css`, `lib/demo.mjs`, `lib/art.mjs`, `app/layout.jsx`, `scripts/build-demo.mjs`, `preview/index.html`).
- Implemented P1 friction reduction: explicit non-destructive reuse for Representative -> Emergency Contact (with Q3->Q44 mapping), Shared Phone (Q4->Q16), Same Address (Q7->Q19, Q19->Q47), searchable 37-barangay filter preserving native `<select name="20">`, desktop step pills, live multi-select counts, miniature walkthrough previews, and collapsible review sections.
- Static checks passed (CSS AST, WCAG contrast, HTML DOM, JS security scan, `py_compile`, ZIP integrity). Runtime checks (`npm test`, `npm run demo`, `npm run build`, `tests/browser.py`, `tests/interaction.py`) must be run locally; see [V6 verification](../docs/verification-v6.md).

### V7 update — 2026-12-14
- Added guided step-by-step micro-pacing (`Guided / Whole section` toggle), choreographed hero/step/field motion, and revised coastal-civic editorial aesthetic (`app/style.css`, `lib/demo.mjs`, `preview/index.html`).
- Designed PostgreSQL relational schema (`db/schema.sql`, `db/seed-reference.sql`) and complete 54-question backend mappings + parameterized SQL builder (`lib/backend-mapper.mjs`).
- Built privacy-safe bilingual SMS/Email notification engine (`lib/notifications.mjs`) with completion-screen readiness preview and Next.js API Route Handlers (`app/api/**`).
- Hardened security and input validation (`lib/security.mjs`, `next.config.mjs`, `tests/security-backend.test.mjs`) and fixed Windows `package.json` `npm test` script.
- Static QA passed; run local Node/Next/Playwright verification per [V7 verification](../docs/verification-v7.md).

### V8 startup update — 2026-12-14
- The Next.js route now server-renders the existing landing page. Registration interaction code is imported only after a landing-page action; the selected action is replayed after mounting so existing home controls continue to work (`app/page.jsx`, `app/landing.jsx`, `lib/landing.mjs`, `lib/demo.mjs`).
- Next.js hydration is enabled under a per-request nonce CSP (`proxy.js`); no `unsafe-inline` script permission was added.
- The standalone preview build uses the same extracted landing markup. See [docs/verification-v8.md](../docs/verification-v8.md).
