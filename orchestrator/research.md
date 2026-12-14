# Research and external evidence

> Current baseline: V8 startup follow-up (2026-12-14). Earlier entries below are historical evidence, not active instructions.

Existing research records are preserved below. Revalidate time-sensitive guidance before relying on it. Documentation reconciliation consulted official OpenAI Codex workflow/agent instructions and Claude Code workflow documentation on 2026-12-14 for general entrypoint and delegation guidance: https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex and https://code.claude.com/docs/en/how-claude-code-works . These do not verify the user's actual installed agent capabilities. No new product, legal or accessibility research was conducted.

## Historical records (preserved)

### Research — reviewed 2026-12-13
- [Google Form](https://docs.google.com/forms/d/e/1FAIpQLSc8d3Xey6ZjHawPyr2zAO3gsvDCS3VIsWHWpIVFymkYFrhWdw/viewform): first page confirms purpose, three categories, 9 pages, RA 10173 reference. Remaining pages inaccessible. Field matrix owns findings.
- [GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages/) and [check answers](https://design-system.service.gov.uk/patterns/check-answers/): topic-focused steps, review/edit before final action. Adopt recognizable controls; do not copy government brand.
- [NHS design system](https://service-manual.nhs.uk/design-system): accessible, consistent public-facing services. Use readable hierarchy and familiar controls.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): accessibility target for contrast, labels, focus, reflow and input assistance. Full conformance requires additional checks.
- [VoltAgent awesome-design-md](https://github.com/VoltAgent/awesome-design-md): reference collection, not an installed skill by itself. [Stripe reference](https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/design-md/stripe/DESIGN.md) suggests deliberate type hierarchy, reject gradients and brand identity; [Notion reference](https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/design-md/notion/DESIGN.md) suggests illustration and clear text structure, reject dense feature grids. No upstream code copied. GCash help URL inaccessible; no claim of verified local comparison.
- [Next static exports](https://nextjs.org/docs/app/guides/static-exports): static hosting possible after actual build; current standalone HTML is generated separately and is not a Next export. Keep chosen framework, avoid new dependencies while registry inaccessible.
- [RA 10173](https://privacy.gov.ph/data-privacy-act/): sensitive data, lawful processing, security and accountability. Production privacy review needed.

Alternatives: single long form versus guided steps (chosen), custom native controls versus third-party component libraries (native now, reassess after actual requirements), manual staff verification versus SMS OTP (defer until approved costs, workflow and security). Metrics proposed: completion rate, time, assistance, errors; no measured baseline. Stakeholder population figure is not abandonment data.

## V2 update
2026-12-13 read-only recheck of Google Form and GOV.UK question/check answers pages: no additional official questions exposed; retain confirmed actor types and provisional fields. User selected B+C then A; use public-service layout and predictable forms, guided sample practice and contextual assistance, with original community editorial landing. Prior Awesome Design MD sources retained; no third-party design or assets copied. Visual review used actual Chromium screenshots; no native participant research performed.


## V3 update — 2026-12-13
V3: User-provided 22-page form is primary requirements evidence. Reused V2 design research, applied staged design and accessibility skill guidance; no claim of new live external reference retrieval. Source field matrix separates form evidence from demo changes.
