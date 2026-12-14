# Engineering — current stack and tooling

> Current baseline: V8 startup follow-up (2026-12-14). Earlier entries below are historical evidence, not active instructions.

Manifest: Next `^16.0.0`, React/React DOM `^19.0.0`; lockfile resolves 16.5.1 / 19.3.1 / 19.3.1. Node >=20.9.0 required by locked Next; Node 22 recommended. Current documentation check used Node 22.16.0/npm 10.9.2. Install with `npm ci`; see README for dev, build, start, Node tests and standalone browser harness. No lint/typecheck script. Windows node_modules in source upload are not portable; clean distribution omits them and `.next`.

V8 uses server-rendered landing, client `app/landing.jsx` event delegation and lazy `lib/demo.mjs` mount/action replay. `proxy.js` supplies a per-request nonce CSP; `next.config.mjs` supplies other security headers. `scripts/build-demo.mjs` bundles shared HTML/JS/CSS, not a Next export. PostgreSQL DDL and dry-run APIs are scaffolding only. Graphify unverified in the current environment; no current index provenance supplied. Use source inspection unless a verified graph exists. See `docs/verification-v8.md`.

## Historical records (preserved)

### Engineering
Next.js App Router remains the selected framework; existing manifest declares Next ^16, React ^19; installed versions unknown. Node 22.16.0 / npm 10.9.2 available here; registry DNS EAI_AGAIN blocks dependency installation. No lockfile generated. No package upgrades added. `app/page.jsx` mounts the dependency-free registration module `lib/demo.mjs` through React effect; `app/style.css` shared. `scripts/build-demo.mjs` generates standalone HTML with the same module and styles, not a Next production export. This bridge permits browser verification with no npm dependencies. For production, consider decomposing into React components, separate locale dictionaries and typed form schema once Next build and actual field mapping are available. No need for backend framework now. `npm test` / `npm run demo` require only Node. `npm install && npm run build` must be run locally before claiming Next build success. Playwright Python browser harness uses installed Chromium; see README. Graphify absent in PATH; targeted source inspection used. No graph indexed.

## V2
Shared pure flow and artwork modules extracted from DOM renderer; no new dependencies. Commands: npm run demo, npm test, python tests/browser.py. Node syntax and standalone browser tests passed, Next build blocked by missing package; registry DNS EAI_AGAIN reconfirmed. Do not call preview a compiled Next export. Full React component migration is not complete.


## V3 update — 2026-12-13
V3: lib/flow.mjs contains 54-question schema, options, branching and validation. lib/demo.mjs renders full-width flow; app/page.jsx mounts it; scripts/build-demo.mjs bundles standalone HTML. Six unit tests and four browser scenarios pass. Next install/build still blocked by registry DNS.

## V6 update — 2026-12-13
V6: Added Next.js `viewport` export (`viewportFit: 'cover'`, `themeColor`) in `app/layout.jsx` and mirrored it in `scripts/build-demo.mjs`. Made `tests/browser.py` and `tests/interaction.py` portable across OSes via `CHROMIUM_PATH` / `/usr/bin/chromium` / bundled Chromium fallback. Container lacked Node/Chromium; static checks passed and local runtime/Next build verification remains required.

## V7 update — 2026-12-14
Fixed Windows `package.json` `test` script (`node --test tests/flow.test.mjs tests/security-backend.test.mjs`). Added `next.config.mjs`, PostgreSQL DDL (`db/schema.sql`), backend modules (`lib/security.mjs`, `lib/backend-mapper.mjs`, `lib/notifications.mjs`), and Next.js Route Handlers (`app/api/**`).
