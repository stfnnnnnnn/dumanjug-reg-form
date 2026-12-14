# Registration demo plan
Goal: demonstrate a complete, accessible bilingual journey using confirmed applicant roles and clearly provisional sample fields. No actual data submission.
- Preserve baseline in handoff/baseline-app. Keep Next.js App Router; share dependency-free browser logic with an offline HTML build so it can be tested despite npm DNS failure.
- Create testable state and validation functions; cover all actor paths, shared/no-phone, optional email, escaping and review edits. Build the UI and test in Chromium.
- Use a simple editorial service layout with a consistent progress rail, visible examples, optional walkthrough and help. Preserve answers on language changes and back navigation; clear data on explicit reset. No local storage for applicant data.
- Verify browser paths at 320px and desktop, keyboard focus, errors, no network submissions, and contrast. Native speaker/PWD review and Next build are separate release gates.
