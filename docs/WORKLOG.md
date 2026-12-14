# Work log

## 2026-12-14 — Documentation reconciliation (V8 baseline)

**Objective:** make the actual uploaded project usable by a developer or another AI agent, preserve prior context, repair stale instructions and logs. Scope: documentation only.

**Inputs:** `dumanjug-oikos-alt.zip` and `starter-existing.md` (existing-repository override). The ZIP still contained `START-HERE.md`; applied requested rename to `starter.md`. Inspected root files, package/lockfile, actual page and landing source, route handlers, proxy/config, browser harness, Git metadata, staged skills and candidate archive count. Prior V8 local build/SSR evidence found in verification V7 follow-up. Old V5/V3 headings and absent historical archive paths reconciled. No source code, schema, dependencies, generated preview content or existing Git history changed. Original snapshots preserved in `docs/history/pre-documentation-reconciliation/`.

**Commands/results:** `npm test` 21/21; `npm run demo` unchanged preview hash; Git status `No commits yet on master`; 87 candidate `SKILL.md` entries and 3 staged folders. Official agent workflow guidance reviewed; actual native agent discovery/delegation not tested. No independent subagents or Graphify execution. 75 local Markdown cross-references resolved; 98 unchanged original non-generated files byte-identical, with original edited documentation preserved as exact snapshots. See `verification-v8.md` for full status. No full browser run, fresh Next build or live service test performed.

**Decisions:** README is human startup guide; starter is project-specific continuation prompt; universal and existing-repository master prompts preserved separately; AGENTS/CLAUDE/CODEX-START route rather than duplicate. Thirteen owners now present current vs historical context; old content preserved. Logs/index and manifest reflect actual upload. Clean source distribution excludes generated `.next`, Windows `node_modules` and `.git` (original upload unchanged; docs-only patch leaves local metadata alone). No destructive migration or policy decision.

**Next:** local locked installation and actual V8 runtime/browser regression checks, then approved UX or backend tasks. See [current state](../orchestrator/present.md).

## 2026-12-14 — Restore detailed milestone history (V8 baseline)

**Objective / inputs:** Merge the supplied `present(1).md` and `security(1).md` into the reconciled current owner files without replacing the latest V8 checkpoint.

**Changes:** Restored the full V3–V8 progress chronology in `present.md`; reinstated the V8 nonce CSP security milestone and retained earlier security history in `security.md`. Corrected the root-relative V8 verification link and clarified CSP ownership and the distinction between exclusion of designated sensitive fields and PII-free notification content. Preserved prior snapshots and all current production blockers. No change to application version, source, schema, dependencies or deployment.

**Evidence / validation:** Compared both supplied files with the pre-reconciliation snapshots and revised owner files; inspected `proxy.js`, `next.config.mjs`, `lib/notifications.mjs` and existing verification records. Checked local Markdown links and patch ZIP integrity. No application tests or runtime security checks rerun; the 21/21 result remains the earlier documentation reconciliation result. No native agents or Graphify invoked.

**Next:** Continue from the V8 checkpoint in [current state](../orchestrator/present.md); merge any newer local changes before replacing these documents.

## 2026-12-14 — Orchestrator path reconciliation (V8 baseline)

**Objective / inputs:** Match the user-provided screenshots showing `starter.md` and all thirteen owner files inside `orchestrator/`. Used the previously reconciled repository plus the restored `present.md`, `security.md` and work log. The local machine was not accessed.

**Changes:** Repaired root entry-point routing, moved the canonical documentation in the reconstructed tree, fixed relative links and root-relative instructions, updated the documentation index, manifest and two project-local skill entrypoints. Preserved restored history and historical evidence; generic master prompts are unchanged and explicitly mapped to the canonical folder.

**Verification:** 96 local Markdown links across active documents resolved; confirmed all fourteen owner/starter paths and no root duplicates in the reconstructed tree. 119 baseline files remained byte-identical at their existing paths, including application source and historical evidence. No application tests, build, agent runtime or Graphify checks rerun; this is a path-only update.

**Next:** Merge patch into the existing project root, retain any newer local changes, then continue from [current state](../orchestrator/present.md).

## Log format for subsequent work

Date + task/version; scope and inputs; actual changes and decisions; skills/agents actually used; commands/results and evidence; failures/skips/approvals; first concrete next action. Update `orchestrator/present.md` and relevant owners; link historical evidence instead of copying it. Never record personal applicant data or secrets.
