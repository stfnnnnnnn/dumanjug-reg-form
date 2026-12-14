# Applying the orchestrator documentation patch

This patch targets the V8 documentation baseline plus the restored `present.md` and `security.md` histories. It follows the user's current layout: `orchestrator/` contains the project starter and all thirteen living owners.

1. Open the existing repository root (where `package.json` resides). Back up pending edits or review them in Git before applying.
2. Extract the patch into the root, merging `orchestrator/`, `docs/` and `.agents/` and the root entry files. Compare any newer local edits before replacement.
3. If the fourteen files already reside in `orchestrator/`, do not move them again. If old root copies still exist, compare and merge any unique content into the canonical files before removing the duplicates. The ZIP cannot delete local files. Keep historical snapshots and the original master prompts under `handoff/`.
4. Keep `README.md`, `AGENTS.md`, `CLAUDE.md` and `CODEX-START.md` at the root. Start agents with `orchestrator/starter.md`. Run all application commands from the root.
5. Check `git status`/`git diff` if Git is available, review links and agent routing, and retain local source and generated dependencies. No application source, lockfile, database or Git metadata is included in this patch. No commit is created.
