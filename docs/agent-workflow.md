# Using AI coding agents in this repository

## Start an agent session

Open the project root in your preferred installed coding agent. Give it the copy-ready prompt in [starter.md](../orchestrator/starter.md) plus one concrete task. For Codex use `AGENTS.md` as shared project instructions; for Claude Code use `CLAUDE.md` and its shared routing. For Antigravity or another agent explicitly direct it to the shared instructions and verify the runtime's actual rules discovery, terminal permissions and subagent capabilities. No tool-specific agent config is assumed to be installed or enabled. The project website itself does not run AI agents.

For ordinary tasks, read the concise entrypoint and relevant living docs. For major reconciliation, the two preserved master prompts are complementary: universal `handoff/starter-new.md` plus existing override `handoff/starter-existing.md`. Never reinitialize the repository from scratch just to use agents.

## Skills-first workflow

Three staged skills live in `.agents/skills/`: inclusive registration, awesome-design-md wrapper and web-design-guidelines. Check whether the chosen agent actually discovers them, then read and follow applicable `SKILL.md` and required references. The candidate ZIP includes 87 entrypoints and may contain incompatible/duplicate third-party instructions. Inventory metadata, review relevant full procedures and prerequisites, inspect scripts/permissions before any execution, and select compatible skills only. Do not bulk install or confuse manual application with native invocation. Document actual selection and outcomes in `orchestrator/skillchecker.md`. Check environment changes and task triggers, use planning/Superpowers, design, security, testing and research skills where applicable.

## Delegation, if supported

Lead agent owns final plan, shared dependencies, integration and documentation. Example independent assignments:

| Role | Example bounded task | Evidence |
|---|---|---|
| Product/requirements | Compare field matrix and actual conditional paths, read-only | Source IDs and discrepancies |
| UX/accessibility | Inspect actual mobile/desktop guided flow, review motion | Screenshots, specific issues, keyboard/reflow checks |
| Frontend | Fix a bounded approved UI problem | Scoped diff and regression test |
| Backend/security | Review dry-run API contracts and threat boundaries | Reproduction/evidence, no live data |
| QA | Independently run agreed checks and review changes | Commands, observed results and limitations |

Use only as many agents as useful. Provide each delegate task, files it may edit (or read-only scope), dependencies, relevant skill instructions, acceptance criteria and required report. Parallelize independent investigations; serialize changes to the same files. Lead rereads current state before integration and runs fresh verification. Worktrees/locks only when authorized and supported; coordinate a single writer for shared docs/graph. If delegation is unavailable, execute the workstreams sequentially and disclose it.

## Example user tasks

- `Read orchestrator/starter.md and verify the V8 localhost startup. Test first-click loading and retry, then fix only reproduced issues and update the logs.`
- `Audit mobile registration friction against the 54-question source. Use inclusive registration and design skills, propose improvements separately from policy changes, and verify any authorized fixes.`
- `Review the dry-run backend privacy boundary using synthetic data only. Do not deploy, provision a database or send notifications.`

At completion require changed files, skills actually used, delegates actually run, decisions, commands/results, blocked checks and the first next action. Update `orchestrator/present.md`, relevant owners, `docs/WORKLOG.md` and `docs/CHANGELOG.md`. Do not create duplicate handoff authorities. See official guidance: [Codex workflows](https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex) and [Claude Code workflow](https://code.claude.com/docs/en/how-claude-code-works). Actual local versions and supported features must be verified in the user's environment.
