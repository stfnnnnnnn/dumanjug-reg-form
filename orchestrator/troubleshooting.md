# Troubleshooting — current and historical

> Current baseline: V8 startup follow-up (2026-12-14). Earlier entries below are historical evidence, not active instructions.

- V8 hydration issue: prior record states CSP blocked Next hydration; `proxy.js` added per-request nonce rather than unrestricted inline scripts. Reproduce on localhost and inspect console/CSP headers and first-action replay before changing it. See V8 follow-up in `docs/verification-v7.md`.
- Install/build: lockfile now exists and a prior local build is recorded; the old npm DNS errors below are historical. Use `npm ci` on the target OS, do not reuse bundled Windows node_modules or `.next`. Check Node version, registry/network and actual error. Do not delete the lockfile as a default fix.
- Browser tests: regenerate preview, install Python Playwright and Chromium (or set `CHROMIUM_PATH`); tests use `set_content`, not localhost Next. `README.md` describes commands and environment. Record exact failing scenario and evidence before changes.

## Historical records (preserved)

### Troubleshooting
- T-01 npm registry DNS EAI_AGAIN (npm view next --fetch-retries=0). No cached deps. Build not available. Generate HTML via `npm run demo` and test with Chromium; install on a network-enabled local environment, lock versions and run Next build.
- T-02 Chromium file navigation ERR_BLOCKED_BY_ADMINISTRATOR. Browser test uses Playwright set_content with locally authored HTML instead; direct local file navigation in this environment not verified. Users can open standalone HTML in ordinary browser or serve it locally.
- T-03 Contact error remained displayed after correction. Input handler now removes stale error association when validation no longer identifies that field; browser flows retested.

V2: Chromium file:// navigation blocked by policy (ERR_BLOCKED_BY_ADMINISTRATOR); used page.set_content on exact generated HTML for tests, not a bypass of deployment restrictions. Next unavailable (`next: not found`); npm view failed EAI_AGAIN. No claim of Next build success. Practice pause wording revised to Exit practice to reflect clearing sample session; mobile completed-step disclosure and contextual support added.


## V3 update — 2026-12-13
V3: legacy `.field label` and `.field input` rules misaligned checkbox/radio controls; explicit V3 overrides corrected rendering. Conditional Q38 changed test locator list; dynamic ID enumeration resolved test failure. File navigation blocked by environment; set_content used. npm registry EAI_AGAIN and Next unavailable. User-specific previous blocker not reproduced with exact inputs; replaced incomplete flow with full schema.

## V6 update — 2026-12-13
- V6 packaging environment lacked `node`, `npm`, and `chromium`; standalone `preview/index.html` was regenerated identically and verified statically (`tinycss2`, `lxml`, contrast audit, JS security scan, `py_compile`).
- `scripts/build-demo.mjs` upgraded to strip multi-line ES `import` blocks.
- `tests/browser.py` and `tests/interaction.py` now discover Chromium portably (`CHROMIUM_PATH` -> `/usr/bin/chromium` -> Playwright bundled Chromium).
