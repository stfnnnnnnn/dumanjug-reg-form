# Experiments and observed results

> Current baseline: V8 startup follow-up (2026-12-14). Earlier entries below are historical evidence, not active instructions.

V8 startup hypothesis: server-rendering the landing and deferring the registration engine improves first content availability without breaking interaction. Prior V8 record reports build and rendered landing success; actual first-click/browser/network-throttling measurements remain pending. Current documentation check: 21 Node tests pass and the standalone rebuild produces the identical SHA-256; no new performance or usability experiment performed. See `docs/verification-v8.md`.

## Historical records (preserved)

### Experiments
E-01: dependency-free interactive demo shared with Next wrapper. Hypothesis: it permits real browser verification despite npm DNS failure. Method: generated inline HTML from same module/CSS, Chromium Playwright set_content (file navigation blocked by browser policy); three representative role/contact paths plus validation and language switch. Five Node tests passed. Browser test results recorded in docs/verification.md. Next hydration/build unverified. E-02: 320px mobile contact screen visual QA revealed stale error after correction; fixed and rechecked. Limitations: synthetic data, no actual PWD users/native linguistic review.

V2: replaced functional-wireframe presentation with B+C primary / A accent. Hypothesis: split public-facing editorial and focused registration layout improves clarity while preserving personality. Actual evidence: five browser journeys pass, selected 320px reflow checks pass; screenshots reviewed. No measured usability improvement or user-test evidence yet.


## V3 update — 2026-12-13
V3: Tested full-width two-column desktop/single-column mobile schema-driven flow and separate practice mode. Red/green 6 unit tests; three manual applicant journeys plus practice scenario pass. See docs/verification-v3.md.


## V4 update — 2026-12-13
V4: Four new tests failed against V3 baseline (school/association gates, work-status gates, pruning, optional inputs). After changes 10/10 unit tests and 5/5 browser scenarios passed. See docs/verification-v4.md.

## V6 update — 2026-12-13
V6: Replaced layered V1–V5 CSS overrides with 3-layer semantic tokens, calibrated contrast ratios across 16 pairs, added P1 reuse shortcuts and searchable barangay filter, and updated Playwright tests for portable Chromium execution. Static checks passed; local Node/Playwright runs pending.
