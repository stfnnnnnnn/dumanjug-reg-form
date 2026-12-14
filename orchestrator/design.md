# User experience — current design direction

> Current baseline: V8 startup follow-up (2026-12-14). Earlier entries below are historical evidence, not active instructions.

B+C then A: modern public service and guided companion, with community editorial warmth. V7 guided/whole-section switch, micro-step pacing, full-width desktop and single-column mobile, explicit reuse, searchable barangay control, collapsible review, progress and meaningful feedback. V8 startup changes preserve this experience. The source PDF covers all 54 questions; do not use the older provisional-field description below as current. Maintain accessible native controls, visible labels/examples, language without state loss, appropriate confirmations, reduced motion and conditional cleanup. Verify actual current localhost and standalone views; historical contrast checks do not establish WCAG conformance. Native Bisaya and PWD usability review pending.

## Historical records (preserved)

### User experience — V2
Selected by user: Direction B (modern public service) + C (guided digital companion), with A (community-centered editorial) as supporting landing art direction. Keep registration calm and predictable, use original expressive artwork and serif display headline only on public landing. Restrained colors, consistent borders and focus rings, 48px-ish targets, wide main form panel and desktop guidance rail; mobile prioritizes one question/topic, hides the desktop side rails, offers accessible completed-step disclosure and contextual help. Display controls in optional panel, language always visible. Text uses system fonts; no remote assets. Purposeful motion only on navigation, disabled for reduced motion. Native controls and form labels; examples persist below inputs. Accessible name on icon+text controls, explicit errors, keyboard focus on next heading. Design research: see research.md.

Flow: home -> optional three-screen walkthrough with miniature form previews -> optional separate practice mode (sample answers per step; does not overwrite registration draft) or registration demo -> role -> member -> conditional representative -> contact -> location -> review/edit -> local demo reference. Pause to home, resume in same tab, reset with confirmation; close/refresh loses answers. Shared/no-phone paths and optional email reveal. Practice exits explicitly and restores prior draft. Help content changes by step; FAQ disclosure on home. No real submission, Gmail, SMS, backend or real tracking. Official source only confirms applicant categories; other fields are provisional.

Verification evidence: docs/verification-v2.md, screenshots preview/. WCAG 2.2 AA target, no full conformance or native-language validation yet. Browser-native history and long-term persistence deferred. Avoid adding friction or motion solely for aesthetics.


## V3 update — 2026-12-13
V3: User requested full-width, maximized responsive workspace, polished interactivity. Form sheet spans available width (up to 1560px); two-column desktop field grid, single-column mobile, 56px primary input targets, section progress and native dialog navigation. Preserve B+C then A direction. Confirmation, error recovery, in-tab break/resume, sample practice, reduced-motion support, semantic controls. See verification-v3.


## V4 update — 2026-12-13
V4: Reveal only relevant follow-ups. Never require an applicant to type none when the previous answer establishes non-applicability. Preserve focus on the controlling answer; recalculate progress from applicable required fields. Hidden values cleared to prevent contradictory answers. Keep independent questions visible (e.g. disability information with no ID, livelihood interests without training interest, officer interest without volunteering).

## V5 interaction language
Directional short step motion, selective conditional reveal, progress interpolation, contextual section feedback, explicit final confirmation with safe return, and completion check animation. Respect system and manual reduced motion; do not delay completion or add confirmation to ordinary navigation. Offer editable reuse of identical interest choices, only when Q52 is empty.

## V6 design & interaction upgrade — 2026-12-13
- Consolidated V1–V5 CSS overrides into a single-pass 3-layer token stylesheet (Direction B + C + A preserved).
- Calibrated accessible coastal-civic palette (`#143b31` forest, `#f6f3ea` abaca paper, `#fffdf9` surface, `#e4efe6` sage, `#993f20` terracotta, `#425b51` muted, `#5e776b` input borders) exceeding WCAG 2.2 AA.
- Custom ease-out (`cubic-bezier(0.23, 1, 0.32, 1)`) and drawer (`cubic-bezier(0.32, 0.72, 0, 1)`) curves, tactile `scale(0.975)` button press feedback, scale-from-0.96 dialog entrance, fine-pointer hover gating, `100dvh`, `viewport-fit=cover`, and full reduced-motion suppression.
- Added P1 reuse shortcuts, searchable barangay filter, step pills, multi-select count badges, miniature walkthrough previews, and collapsible review sections.

## V7 guided pacing, choreographed motion & editorial aesthetic — 2026-12-14
- Multi-question sections now default to calm 1–2 question guided micro-steps (`MICRO_GROUPS`, clickable `Part X of Y` dots, per-part validation) with a seamless `Guided` / `Whole section` toggle.
- Added choreographed non-blocking hero entrance, directional micro-step slide + micro-scale transitions, gentle field stagger, role icon medallions, and warm abaca-linen ambient background.
- Added demo Notification Readiness Preview card on completion showing mapped SMS/Email/barangay follow-up channels without sending real messages.
