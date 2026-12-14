# V8 startup and CSP verification

Date: 2026-12-14

## Changes
- Compared `dumanjug-oikos/app/page.jsx` with this project's previous page; both were identical client-only wrappers with a loading placeholder.
- Extracted the current landing markup for server rendering and the standalone demo (`lib/landing.mjs`). The Next.js landing page is visible in the initial response; `lib/demo.mjs` is imported only after a landing-page action, and that action is replayed after mount.
- Added a fresh per-request CSP nonce through `proxy.js`. This keeps Next.js hydration enabled without allowing arbitrary inline scripts. The page uses dynamic rendering so Next.js can attach the nonce.

## Verification
- `npm test`: 21/21 passed.
- `npm run demo`: passed.
- `npm run build`: passed; `/` is dynamically rendered and the API routes remain available.
- Production browser: server-rendered heading and landing content appear without the old loading placeholder; the first Start click opens the form, the first Walkthrough click opens the guide, language switching works, and selecting a role advances to the next step.
- Production response contains the nonce-bearing CSP and Next.js script nonce attributes. Browser checks reported no CSP errors after the nonce fix.
- Ten local production HTTP samples had a 94.5 ms median (one 335 ms outlier). Initial JS assets total about 177 KB gzip; the registration app is deferred as a separate ~24 KB gzip chunk.

Real-device testing and network-throttled browser measurements remain pending. These results are local production-build measurements, not a guarantee of end-user load time.
