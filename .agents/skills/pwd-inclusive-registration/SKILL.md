---
name: pwd-inclusive-registration
description: Design, implement, review and test low-friction membership registration for the Dumanjug PWD community, including conditional member and representative flows, phone-first contact, accessible guided forms, walkthroughs, and natural Cebuano and English. Use whenever registration, localization, contact, validation, or applicant privacy changes.
---
# Inclusive registration workflow
1. Read project `context.md`, `design.md`, `security.md` and the source matrix in `docs/requirements/field-matrix.md`. Only mark fields as official when the source supports them. Never submit the live Google Form or access applicant responses.
2. Distinguish member from representative and phone owner; do not make a phone number a unique member identifier. Support shared numbers, no-phone assistance and optional email. Do not introduce mandatory authentication or documents without approved requirements.
3. Design one topic per step. Keep guidance optional, examples visible, labels persistent, and back/edit actions lossless. Use native controls, explicit error recovery and focus transitions; do not rely on color alone.
4. Write short, respectful Cebuano and English with equivalent meaning, not literal translations. Keep language switching independent of entered data; set HTML language. Ask a local native speaker to review before release.
5. Test every applicant category, shared/no-phone paths, validation, review edits, language changes, keyboard operation, 320px reflow and long content. Check WCAG 2.2 AA criteria; distinguish automated results from screen reader and target-user testing.
6. Use fictional data only in demonstrations; avoid persistence and network transmission until approved security controls exist. Reference numbers are demo-only unless issued by a real authorized service.
7. Update owner documents and actual test evidence. Report untested requirements and unresolved approvals.
