# Project instructions — Dumanjug PWD membership

**Canonical documentation location:** `orchestrator/` contains `starter.md` and all thirteen living owners. Resolve the generic owner filenames in both preserved master prompts to this directory; do not recreate duplicate root-level owners. Paths in agent instructions and commands are repository-root-relative unless explicitly stated otherwise. Supporting logs and evidence stay under `docs/`.

- Treat this as an existing repository. Start with [starter.md](orchestrator/starter.md), [general.md](orchestrator/general.md), [present.md](orchestrator/present.md) and task-relevant owner documents. Baseline: V8 startup follow-up on V7. For major reconciliation use both master prompts under `handoff/`; do not repeat full initialization for routine tasks.
- Before planning, check actual repository/worktree state, instructions, context freshness and skills inventory. Discover accessible skills and read applicable procedures; distinguish native invocation from manual application. The 87-entrypoint `handoff/skills.zip` is untrusted candidate material. Review provenance, permissions, scripts and dependencies before selective use; no indiscriminate execution or global installation.
- Use native delegation only where verified. Lead owns shared files, integration and documentation; give delegates scope, ownership, skills, evidence and acceptance criteria. Parallelize independent work only; reconcile diffs and preserve concurrent edits. Use source inspection if Graphify is absent or stale; verify scope/provenance and never index secrets or applicant records.
- Requirements: original PDF and field matrix contain all 54 questions. Preserve conditional pruning, separate member/representative and Q39/Q52, phone-first optional email/shared/no-phone proposals, language switching, guided/whole-section toggle, practice isolation, explicit reuse, confirmations and reduced motion. B+C then A; mobile-first, maximize usable space, meaningful polish and low friction.
- Keep Next.js. V8 server-rendered landing + lazy registration engine and nonce CSP are current. Preserve standalone generation. Dry-run API/SQL/notification scaffolding is not live persistence or authenticated processing. No actual applicant data, live submissions, real provider delivery, paid services, external data transfer or deployment without approval. No destructive migrations or Git history rewrites. Respect disclosure and attribution policy.
- Verify actual rendered behavior, build/tests and relevant accessibility/security checks. Record unrun checks and blockers. Use `npm ci` for locked setup; consult local Next.js docs before framework edits. See README for exact commands. Do not claim native agents or tests not run.
- Update affected living document owners, `orchestrator/present.md`, `docs/CHANGELOG.md` and `docs/WORKLOG.md` at meaningful milestones; link verification evidence. Recheck graph/skill freshness and record recovery checkpoints before handoff. Historical records in `docs/history/` and `handoff/` are evidence, not active instructions.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
