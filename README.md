# Dumanjug PWD Online Membership System

A bilingual, mobile-first registration demonstration for the Dumanjug Federation of Persons with Disabilities. Built to reduce the friction of the original Google Form through guided registration, conditional questions, accessible controls, and phone-first contact options.

**Current baseline:** V8 startup follow-up on the V7 guided registration and backend scaffolding. **Development/demo only** — no live membership submissions, database connection, authentication, or actual SMS/email delivery. Use fictional applicant data only.

## Quick start — Windows, macOS, Linux

### Option A: Open the offline demo (no installation)

Extract this repository and open [`preview/index.html`](preview/index.html) in a normal browser, such as Chrome or Edge. Do not open it in a static ZIP or document preview. The demo runs independently of Next.js; answers are held in memory and lost when the tab is closed or refreshed.

To try the whole flow: choose Bisaya or English, select **Try it first**, follow or skip the walkthrough, choose an applicant type, and use the fictional sample-fill controls. Review your answers, agree to the demonstration declaration and confirm completion. You can also select Start registration and fill the relevant fields manually. The reference number and notification preview are illustrative, not live application records.

### Option B: Run the Next.js application (recommended for development)

Prerequisites: Node.js 22 recommended (the locked Next.js version requires Node >=20.9.0), npm, and internet access for the first dependency installation. Git and an editor are recommended. Python is only necessary for the optional browser tests. No database or environment variables are required for the current demo.

Open the extracted **project root** (the folder containing `package.json`) in VS Code or a terminal. Check the tools:

```sh
node -v
npm -v
```

Install exact locked dependencies and start the development server:

```sh
npm ci
npm run dev
```

Open http://localhost:3000 (or the URL printed in the terminal). Press Ctrl+C to stop the server. If port 3000 is in use, use `npm run dev -- --port 3001` and open the corresponding URL.

For a production-mode **local** build, stop the dev server first:

```sh
npm run build
npm start
```

Open http://localhost:3000. This is not a deployment or permission to accept real applications. The V8 landing page is server-rendered; the registration engine loads on the first landing-page interaction. The standalone HTML is not a Next.js export.

The clean source package omits `node_modules/` and `.next/` because these are platform-specific/generated. Reinstall rather than copying Windows binaries to another OS. Keep `package-lock.json`; use `npm install` only when intentionally changing dependencies or repairing an approved lockfile mismatch.

## Testing and verification

Run from the project root:

```sh
npm test
npm run demo
```

`npm test` runs the two Node test suites (flow plus security/backend helpers). `npm run demo` rebuilds the standalone HTML in `preview/index.html`. After changing shared UI or flow code, regenerate the preview before testing it.

Optional browser tests (Python 3 required):

```sh
python -m venv .venv
```

Activate the virtual environment using `.venv\Scripts\Activate.ps1` on Windows PowerShell or `source .venv/bin/activate` on macOS/Linux. If PowerShell activation is restricted, use `.venv\Scripts\python.exe` directly instead of changing system execution policy. On some systems the Python command is `python3` or `py -3`.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
python tests/interaction.py
```

On Linux, Playwright may need additional system browser dependencies; review its platform-specific instructions. The scripts use `CHROMIUM_PATH`, system `/usr/bin/chromium`, or Playwright Chromium in that order. To use an existing Edge install on Windows, set `$env:CHROMIUM_PATH = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"` in PowerShell (verify the path on your machine). Browser scripts exercise the standalone HTML via `page.set_content`, and may write screenshots and results under `preview/` and `docs/`. They do **not** test the served Next.js app; separately verify startup, hydration, the first interaction, API contracts and responsive behavior on localhost. No lint/typecheck scripts are currently defined.

Current evidence: 21/21 Node tests freshly passed during the documentation reconciliation. The regenerated standalone HTML was byte-identical. Earlier local V8 build/SSR checks are recorded in [`docs/verification-v7.md`](docs/verification-v7.md); see [`docs/verification-v8.md`](docs/verification-v8.md) for the distinction between prior results and current checks. Full browser, database and release gates remain open.

## Working with AI coding agents

All thirteen living documentation files and the project-specific starter are in [`orchestrator/`](orchestrator/). Open the **repository root**, not the orchestrator folder, when running commands or starting an agent. `AGENTS.md`, `CLAUDE.md`, `CODEX-START.md` and this README remain at the root. Supporting requirements, verification reports and logs remain under `docs/`; reusable master prompts remain under `handoff/`.

1. Open this project root in Codex, Claude Code, Antigravity or another repository-aware coding environment.
2. Give the agent your concrete task using the copy-ready prompt in [`orchestrator/starter.md`](orchestrator/starter.md). `orchestrator/starter.md` is a human-invoked project entry point, not an automatically loaded runtime config.
3. Codex should use [`AGENTS.md`](AGENTS.md); Claude Code should use [`CLAUDE.md`](CLAUDE.md) and follow its routing. For other environments, explicitly instruct the agent to read `AGENTS.md` and verify supported project rules, skills, and delegation. See [`docs/agent-workflow.md`](docs/agent-workflow.md).
4. Review the agent's assessment, changes and evidence. Require actual skills-first task selection, scoped parallel delegation if supported, verification and synchronized documentation. Do not request a full reinitialization for every small task.

The three staged skill folders are under `.agents/skills/`. `handoff/skills.zip` is an untrusted 87-entrypoint candidate library, **not** a fully installed or approved collection. Inspect it before selective installation or execution. `handoff/starter-new.md` contains the universal master procedure; `handoff/starter-existing.md` preserves the supplied existing-repository variant. For major reconciliation, use both with `orchestrator/starter.md`; normal tasks use the concise workflow.

## Repository map

| Path | Responsibility |
|---|---|
| `app/`, `proxy.js`, `next.config.mjs` | Next.js landing, route handlers, styles and security headers |
| `lib/` | 54-question schema, registration renderer, art, backend mapping and notification/security helpers |
| `db/` | Proposed PostgreSQL 15+ schema and barangay reference seed |
| `scripts/`, `tests/`, `preview/` | Standalone generator, automated tests and demo/screenshot evidence |
| `docs/requirements/` | Original 22-page PDF, source notes and field matrix |
| `docs/` | Verification, logs, agent workflow, backend guide and documentation index |
| `.agents/skills/`, `handoff/` | Staged skills, candidate archive, reusable master prompts and prior source |
| `AGENTS.md`, `CLAUDE.md`, `CODEX-START.md` | Root-level agent entry points |
| `orchestrator/starter.md` | Project-specific continuation prompt |
| `orchestrator/` | Thirteen living documentation owners plus `starter.md`; see the [documentation index](docs/README.md) |

## Backend and release boundaries

The three API handlers are dry-run scaffolding. PostgreSQL DDL and seed files are not an installed database; setting `DATABASE_URL` alone does not persist anything. Notifications are mocked; the status route returns a placeholder. The client registration flow remains offline/in-memory, including on the Next.js website. No real applicant information should be entered. See [backend guide](docs/database-and-backend.md) and [security](orchestrator/security.md) before any integration.

Priorities: complete V8 served-browser regression checks, review conditional and reuse flows, native Dumanjug Cebuano review, accessibility and target-user testing, stakeholder approval for changed requiredness, privacy/security review and approved backend implementation. See [current state](orchestrator/present.md) and [change history](docs/CHANGELOG.md).
