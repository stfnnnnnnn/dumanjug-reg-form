# Preservation-first reconciliation map

Scope: authorized documentation repair only, 2026-12-14. All original modified files retained in `history/pre-documentation-reconciliation/` with their original relative paths. No application source or database changes.

| Existing source | Target owner/action | Reason / risk |
|---|---|---|
| README with V3 title and appended V7 notes | README: current operational guide, history retained | Resolve stale startup and dependency claims; low |
| START-HERE.md | starter.md: renamed and expanded project entry point | User requested rename; low |
| Supplied starter-existing.md + existing starter-new.md | handoff: preserve both, link from starter | Companion preservation-first workflow; low |
| AGENTS.md, CLAUDE.md, CODEX-START.md | Concise current routing, preserve generated Next blocks | Avoid duplicate/conflicting instructions; low |
| Thirteen root owners | Current summary with earlier entries labeled historical; present/general rewritten with original snapshots | V8 evidence vs stale V3/V7 claims; low |
| Backend guide | Current dry-run caveats, retain V7 guide | Distinguish intended and implemented behavior; low |
| Verification V1-V7 and JSON/screenshots | Keep unchanged; add V8 documentation check | Preserve evidence, no fabricated test results; low |
| BUNDLE-MANIFEST.json | Replace inventory claims with actual distribution metadata; original snapshot retained | Old archive paths missing from supplied ZIP; low |
| Candidate skills, staged skills, PDF, code, lockfile, SQL | Keep byte-identical | No scope expansion |
| Windows node_modules, .next, .git | Omit only from clean-source distribution; original ZIP remains untouched | Generated/platform-local files and empty Git metadata; local patch does not delete them |

No consequential source, infrastructure, policy or data-processing changes authorized or made. Remaining conflicts are recorded in [current state](../orchestrator/present.md) and [V8 verification](verification-v8.md).

## 2026-12-14 — Orchestrator directory routing

The user has relocated the project-specific starter and all thirteen living owners into `orchestrator/`. The earlier table describes the original reconciliation, not their current paths. Preserve content and ownership; repair live links and instructions in root entry points, supporting docs, local skills and the manifest. Keep historical evidence and generic master prompts unchanged. No application changes.
