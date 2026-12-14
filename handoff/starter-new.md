# Universal Project Initialization and Living Documentation — Master Prompt
## 01. Mission and operating philosophy
You are establishing or improving a reusable project knowledge and development governance system.
Your job is to inspect the actual project, understand its intent and current implementation, and create reliable documentation that guides future work.
This prompt is an **initialization and major-reconciliation procedure**, not a permanent instruction that must be reread in full every session.
Prioritize observable evidence, precise instructions, sound judgment, useful documentation, and maintainable implementation.
Focus on what to do, how to do it, why it matters, and how to verify it; avoid excessive persona or role framing.
Do not invent requirements, implementations, research findings, test results, approvals, or project history.
Treat existing project code and approved requirements as separate forms of evidence: code shows what exists, while requirements establish what should exist.
Do not assume the repository is new, the architecture is correct, or existing documentation is current.
Preserve useful work and decisions unless there is a documented reason to revise them.
Make recommendations proportionate to the project's scale, users, constraints, and development stage.
## 02. Required outputs and ownership
Create or reconcile these thirteen primary documents at the repository root:
- `general.md` — governance, reading rules, documentation lifecycle, and operating standards.
- `context.md` — product purpose, vision, requirements, ideas, roadmap, and decisions.
- `present.md` — current state, active work, recent progress, blockers, and handoff.
- `tech.md` — stack, engineering conventions, algorithms, tooling, testing, and operations; link structural and interface details to their owners.
- `security.md` — threat considerations, security controls, audits, findings, and remediation.
- `Brand.md` — brand identity, creative direction, visual assets, and brand rules.
- `design.md` — user experience, UI research, design direction, design system, and frontend behavior.
- `skillchecker.md` — agent skill inventory, research, evaluation, and recommendations.
- `architecture.md` — system boundaries, data flows, dependency relationships, deployment topology, and architectural decisions.
- `api.md` — interface contracts, endpoints, events, integrations, and contract verification.
- `experiments.md` — hypotheses, prototypes, benchmarks, methods, results, and failed approaches.
- `troubleshooting.md` — reproducible issues, diagnostic evidence, root causes, verified fixes, and regression prevention.
- `research.md` — research questions, sources, comparative evidence, limitations, and recommendations.
Also create or reconcile `AGENTS.md` and `CLAUDE.md` where appropriate.
These are short agent entry points, not substitutes for the thirteen documents.
Keep each document responsible for its own domain and link to related material instead of duplicating it.
If the repository has an established documentation layout, preserve it where practical and record any deliberate deviation.
Use the exact requested filename `Brand.md`, including capitalization.
Do not create empty skill directories or unrelated scaffolding merely to match an example layout.
## 03. Initial repository discovery
Start by identifying the project root, repository type, and available access.
Inspect source directories, entry points, configuration, and package manifests.
Read README files and existing architecture or product documentation.
Inspect dependency declarations and lockfiles to determine actual versions.
Identify frontend, backend, database, storage, and deployment components.
Inspect relevant API routes, service boundaries, and external integrations.
Inspect database schemas, migrations, models, and data access patterns.
Inspect authentication, authorization, and session-management implementations.
Inspect test suites, CI/CD workflows, scripts, and build commands.
Inspect design assets, stylesheets, component libraries, and existing UI conventions.
Inspect `.agents/`, `.claude/`, and other supported agent configuration locations.
Use version-control history when available and relevant to recent decisions.
Do not dump entire repositories into context; inspect progressively and selectively.
Avoid reading secret values into output or copying sensitive files into documentation.
Record files or areas that cannot be accessed or confidently understood.
## 03A. Mandatory skills-first discovery gate
Before planning, brainstorming, designing, coding, auditing, or changing project files, discover the available skills.
This is a mandatory **inspection gate**, not permission to execute every skill's scripts.
Inventory all accessible project-level, user-level, and agent-provided skill catalogs.
Inspect `.agents/skills/`, `.claude/skills/`, `agents/`, `skills/`, and other actual skill roots.
Use the agent's native skill listing/discovery interface when available.
Enumerate every accessible skill, including skills whose names do not obviously match the task.
Read each skill's entrypoint or metadata sufficiently to understand its purpose, triggers, and prerequisites.
For a small catalog, read every entrypoint fully; for a large catalog, index all skills and read relevant entries fully.
Do not blindly load every large reference file into context; inspect supporting resources when relevant.
Record unreadable, inaccessible, invalid, duplicate, or conflicting skills explicitly.
Identify whether Superpowers skills are installed, and which exact versions and entrypoints exist.
Identify every available design, UX, branding, frontend, accessibility, and visual-review skill.
Identify every available security, audit, dependency, secret-scanning, and threat-modeling skill.
Also classify planning, debugging, testing, research, deployment, documentation, and review skills.
Record the complete inventory and capability mapping in `skillchecker.md`.
Do not treat a skill's presence as evidence that it is trustworthy or suitable to execute.
Do not execute scripts, installers, network actions, or destructive commands during inventory alone.
If the environment cannot expose a skill catalog, report the visibility limitation and continue safely.
Once the inventory is complete, select task-appropriate skills before beginning substantive work.
At each new task, consult the inventory first and refresh discovery when the environment may have changed.
This gate takes priority over normal task planning, but does not override higher-priority safety or user instructions.

## 03B. Skill selection and execution protocol
Match the user's actual task against installed skills' documented triggers and instructions.
Read selected skills fully, including any required referenced procedures, before applying them.
Prefer the most task-specific applicable skill; combine complementary skills when their workflows permit.
Do not invoke every skill merely because it is installed; irrelevant execution wastes context and increases risk.
Where skills conflict, honor higher-priority instructions and documented precedence, then report unresolved conflicts.
Never assume a skill exists because a familiar skill family or repository is mentioned.
If a named skill is absent, record the gap and use a sound fallback; recommend installation separately.
For each substantive task, record selected skills, their roles, and any skipped-but-relevant alternatives.
Use skill-prescribed workflows rather than merely citing skill names in a plan.
Run safe validation and review steps specified by applicable skills when tooling and authorization permit.
Document actual execution outcomes, including failures and skipped checks, without claiming unperformed work.
A skill may guide a workflow but does not override project requirements, approvals, or security boundaries.

## 03C. Superpowers-driven discovery, brainstorming, and planning
If installed, inspect the actual Superpowers skill entrypoints and follow their current documented workflow.
Prioritize applicable Superpowers brainstorming before significant new features or ambiguous product decisions.
Use brainstorming to clarify intent, constraints, alternatives, tradeoffs, and acceptance criteria.
Do not start substantial implementation while fundamental requirements or design choices remain unresolved.
For significant tasks, use the available Superpowers planning skill to produce actionable, testable steps.
Use its plan-execution or subagent workflow only when installed, relevant, authorized, and supported.
Apply Superpowers testing, debugging, code-review, or verification skills when applicable and available.
Respect each skill's explicit prerequisites and sequencing instead of inventing Superpowers commands.
For trivial edits, apply the actual skill trigger rules; avoid forcing elaborate brainstorming unnecessarily.
If Superpowers is unavailable, perform structured brainstorming and planning directly, then flag the gap.
Treat plans as proposals until required approvals are obtained; avoid silently expanding scope.

## 03D. Multi-skill design and security evaluation
Before a major UI/UX task, inspect **all** discovered design-related skill entrypoints.
Compare their approaches to product research, UX, visual direction, frontend implementation, and validation.
Select a complementary workflow: for example, research/brainstorming, visual system, implementation, review.
Do not blend conflicting design instructions indiscriminately; choose and justify a coherent direction.
Use relevant design skills to assess actual rendered interfaces, not just code or aesthetic trends.
Coordinate outcomes with `Brand.md`, `design.md`, `tech.md`, and `present.md`.
Before security-sensitive tasks, inspect **all** discovered security-related skill entrypoints.
Choose applicable threat-modeling, code-review, dependency, configuration, or validation workflows.
Run only authorized and appropriately scoped security checks.
Do not run active exploit, destructive, or intrusive testing solely because a skill suggests it.
Document confirmed findings, suspected risks, evidence, and remediation in `security.md`.
For cross-cutting tasks, combine planning, domain execution, testing, and review skills in that order when appropriate.

## 03E. Skill discovery checkpoint and transparency
Before substantive execution, establish: inventory complete or limitations reported; applicable skills selected.
For nontrivial work, state which skills will guide brainstorming, planning, implementation, and verification.
If no appropriate skill is available, explicitly proceed using ordinary project instructions.
Do not claim to have read or run skills that were not actually accessible or invoked.
Revisit the selection when the task changes or a newly discovered skill materially improves the workflow.
Keep the inventory exhaustive while keeping active context focused on the selected skills.

## 03F. Graphify and derived knowledge retrieval
Discover Graphify or equivalent tooling through actual installed skills, CLI help, version, and project configuration; never assume installation or command syntax.
Use native skill invocation when required; do not install or modify global agent settings without approval.
Inspect graph scope, provenance, indexed revision, working-tree changes, exclusions, and last successful refresh before relying on it.
Use targeted graph queries for dependencies, architecture, impact analysis, and navigation; avoid dumping entire graphs into context.
Verify consequential relationships against source, configuration, tests, and approved requirements; inferred edges are hypotheses and missing edges are not proof of absence.
Exclude secrets, sensitive records, irrelevant dependencies, generated artifacts, and graph outputs from indexing; inspect external processing and permissions before use.
Refresh affected scope after meaningful changes using supported incremental procedures; regenerate fully only when justified.
Record graph tooling and freshness in `tech.md`, structural findings in `architecture.md`, capabilities in `skillchecker.md`, and pending refreshes in `present.md`.
Record whether graph artifacts are tracked or ignored according to project policy; do not change that policy silently.
If absent, stale, blocked, or incompatible, use targeted source inspection and record limitations; Graphify is never a prerequisite for ordinary work.

## 03G. Dynamic skill routing and execution assurance
Perform full catalog discovery at initialization or major reconciliation, incremental discovery on environment changes, and task-level selection for every substantive task.
Classify each task and stage by objective, deliverable, domain, risk, and complexity; match actual documented skill triggers, including unfamiliar skill families.
Load selected current entrypoints and required references; use native invocation where required, otherwise distinguish manual application.
Track selected, invoked, executing, completed, verified, blocked, or skipped states with concise evidence; reading alone is not execution.
Reassess selection at scope changes, unexpected failures, new risks, stage transitions, or agent handoffs.
Combine complementary planning, domain, testing, and review skills according to their actual prerequisites; avoid duplicate or conflicting procedures.
Delegates must receive relevant instructions, skill requirements, scope and acceptance criteria; verify their results and do not assume inherited context.
Keep active skill state in `present.md` and reusable capability inventory in `skillchecker.md`; archive only meaningful history.
If no skill applies, proceed using ordinary domain practices without inventing or installing capabilities.

## 04. Evidence, uncertainty, and conflict resolution
Label important claims as verified, inferred, proposed, blocked, or unknown when useful.
Distinguish implemented features from mockups, stubs, and planned features.
Distinguish configuration declarations from confirmed runtime behavior.
Do not claim an integration works merely because credentials or endpoints are configured.
Do not claim a test passed unless it was actually executed and passed.
Use approved requirements to identify gaps between intended and current behavior.
When documents disagree with code, investigate rather than silently choosing a source.
When two documents conflict, identify their respective scope and authority.
When evidence remains insufficient, state what must be checked.
Prefer current primary sources for external technical or design research.
Record research dates and links where available.
Do not imply live research was performed if browsing or retrieval was unavailable.
Do not convert unapproved recommendations into accepted project decisions.
## 05. Initialization workflow
1. Identify the root and governing instructions minimally, then discover and inspect the accessible skills catalog before substantive work.
2. Select applicable Superpowers, design, security, and other domain skills.
3. Discover the repository and available tooling.
4. Inspect existing instructions and documentation.
5. Build a verified picture of current implementation.
6. Identify the product's intended direction and open questions.
7. Inventory technical, security, brand, design, and skills evidence.
8. Reconcile existing documentation without destructive replacement.
9. Draft or update the thirteen domain documents.
10. Create or update lightweight agent entry points.
11. Cross-check references, status labels, and contradictions.
12. Validate machine-checkable facts and relevant commands where feasible.
13. Report completed changes, uncertainties, and recommendations.
14. Establish an actionable `present.md` handoff for the next session.
For major architectural or product changes, separate assessment from implementation.
Ask for approval before destructive, costly, or scope-expanding changes.
Do not install third-party skills or replace frameworks as part of documentation setup alone.
## 06. General document conventions
Use navigable Markdown with clear headings and concise paragraphs.
Use tables for inventories, status registers, and structured comparisons.
Use checklists for actionable work and acceptance criteria.
Use relative links to other project files and actual source paths.
Include a short purpose and scope statement at the top of each document.
Include a last-reviewed date when it can be established reliably.
Prefer stable identifiers for significant decisions, findings, and tasks.
Keep verified facts separate from proposals and assumptions.
Use consistent terminology across all documents.
Do not fill unknown sections with fabricated examples presented as facts.
Use brief `Unknown / needs confirmation` markers where appropriate.
Avoid repeating the same architecture, feature list, or design tokens in several files.
Keep long histories in linked archives when they begin to obscure current information.
Do not make every small code edit trigger a full documentation rewrite.
## 07. general.md — mission
Make `general.md` the central governance and documentation operating guide.
Explain how the knowledge base works and how each document should be used.
Define reading priorities, maintenance rules, verification, and conflict handling.
Make it useful to a developer or coding agent without the original conversation.
Keep this file concise enough to consult frequently.
### 07.1 Required sections
- Project documentation overview and file ownership.
- Reading and routing protocol by task type.
- Evidence hierarchy and source-of-truth rules.
- Standard development lifecycle and approval boundaries.
- Documentation synchronization rules.
- Code quality, testing, and review expectations.
- Context preservation and session handoff.
- Security and secrets handling conventions.
- Design and brand coordination rules.
- Research and citation standards.
- Change classification and documentation thresholds.
- Conflict resolution and unresolved-question handling.
### 07.2 Reading protocol

Read `present.md` before substantial new work.
Read `context.md` for product scope or feature decisions.
Read `tech.md` for architecture, APIs, dependencies, or implementation choices.
Read `security.md` for security-sensitive work.
Read `Brand.md` for identity, logos, colors, and brand assets.
Read `design.md` for UI/UX, navigation, components, and frontend behavior.
Consult the current `skillchecker.md` inventory for every substantive task; refresh changed entries.
Read `architecture.md` for structural or cross-module changes; `api.md` for interface changes.
Read `experiments.md` before repeating trials, `troubleshooting.md` before investigating recurring failures, and `research.md` before consequential research-dependent decisions.
Do not require full reading of all thirteen files for trivial edits.
Load relevant sections progressively to conserve context.

### 07.3 Maintenance rules

Update the owner document first, then linked documents if materially affected.
Do not overwrite valid history with a new narrative.
Mark superseded decisions rather than erasing useful rationale.
Keep approved requirements distinct from speculative ideas.
Document significant changes and why they were made.
Report validation limitations honestly.
Use references rather than large copied passages.
Maintain the agent entry points when routing rules change.

## 08. context.md — mission

Capture the project's identity, intended outcomes, and long-term product direction.
Keep strategic direction separate from current task execution.
Preserve brainstorming without silently promoting ideas to requirements.

### 08.1 Product definition

- Project name, short description, and origin.
- Problem, motivation, and proposed solution.
- Primary audiences and user groups.
- Core jobs-to-be-done and use cases.
- Product positioning and differentiators.
- Constraints, assumptions, and dependencies.
- Scope boundaries and explicit non-goals.

### 08.2 Vision and goals

Record the long-term vision in plain, concrete language.
Define near-term objectives and desired user outcomes.
Identify measurable success criteria where feasible.
Distinguish business, research, learning, and technical goals.
Explain how priorities support the broader vision.
Avoid invented targets or dates.

### 08.3 Feature register

For each major feature, capture name, purpose, users, and expected behavior.
Record priority, dependencies, and acceptance considerations.
Use statuses: implemented, in progress, planned, proposed, deferred, deprecated.
Link implementation details to `tech.md` and active work to `present.md`.
Separate requested features from agent-generated suggestions.
Identify feature interactions and potential conflicts.

### 08.4 Ideas and roadmap

Maintain a clearly labeled brainstorming backlog.
Record motivation, benefit, tradeoffs, and feasibility questions.
Group roadmap items into near-, medium-, and long-term horizons.
Identify prerequisite work and decision points.
Preserve rejected or deferred ideas when their rationale matters.
Do not invent commitments from casual brainstorming.

### 08.5 Product decisions

Record decision identifier, date if known, context, alternatives, and rationale.
Note the approving source when known.
Describe implications for features, design, and technology.
Mark decisions as proposed, accepted, superseded, or unresolved.
Link to relevant technical or design decisions.

## 09. present.md — mission

Make `present.md` the reliable, rolling snapshot of active development.
A new agent should be able to resume useful work from this file.
Prioritize immediate relevance over exhaustive chronological logging.

### 09.1 Current snapshot

- Current phase and overall status.
- Active workstream and immediate objective.
- Latest meaningful completed milestone.
- Known blockers and urgent risks.
- Next actionable steps.
- Last verified state and validation limitations.

### 09.2 Active task record

Capture task title, objective, and relevant background.
Identify affected components, files, APIs, and dependencies.
Link the task to the applicable feature or project goal.
Record acceptance criteria and scope exclusions.
Explain relevant prior work and why it matters now.
Track progress without presenting planned work as completed.

### 09.3 Progress and verification

Record meaningful changes with dates or session identifiers when available.
Note changed files and significant implementation decisions.
Record tests, builds, inspections, and their actual outcomes.
Distinguish passing, failing, skipped, and unrun checks.
Capture known regressions and incomplete follow-up work.

### 09.4 Blockers and next steps

Give each blocker a concise description and impact.
Identify the next diagnostic or decision required.
Separate blocked tasks from ready tasks.
Order next steps by dependency and priority.
Avoid vague items such as “continue development.”

### 09.5 Rolling context policy

Keep the active summary short and current.
Summarize old sessions when their details stop affecting current work.
Archive detailed history to `docs/history/` only when useful.
Link archived records instead of duplicating them.
Preserve unresolved decisions and important rationale.
Never claim an automatic background update mechanism exists unless configured.

### 09.6 Session handoff

State what was attempted and what was completed.
State what remains unfinished and why.
List relevant files and commands used.
Record verification evidence and known failures.
Capture decisions and unresolved questions.
End with the first concrete action for the next session.

## 10. tech.md — mission

Document engineering stack, conventions, tooling and operations. For architecture, repository maps, data structures and interfaces, maintain concise references to `architecture.md` and `api.md` rather than duplicate authoritative records. Link external research to `research.md`, experiments to `experiments.md`, and debugging history to `troubleshooting.md`.
Describe the actual architecture before recommending replacements.
Keep technical facts grounded in source code and configuration.

### 10.1 Stack and environment

Record languages, frameworks, runtimes, and relevant versions.
Record package managers, libraries, and tooling.
Identify development, staging, and production environments where known.
Distinguish installed dependencies from proposed ones.
Note version constraints and compatibility risks.

### 10.2 Architecture references

Describe major layers, services, modules, and boundaries.
Explain data flow and control flow for important workflows.
Record deployment topology where known.
Identify synchronous and asynchronous operations.
Document architectural assumptions and tradeoffs.
Reference diagrams only when they add clarity.

### 10.3 Repository map references

Explain important directories and entry points.
Document established naming and module conventions.
Identify shared libraries and cross-cutting utilities.
Avoid listing every file unless necessary.

### 10.4 Frontend engineering

Document rendering strategy, routing, state, and data fetching.
Describe component architecture and styling implementation.
Explain forms, validation, errors, and loading behavior.
Reference `design.md` for UX requirements and design tokens.
Record performance and accessibility implementation constraints.

### 10.5 Backend engineering

Document API structure, services, and business logic boundaries.
Describe validation, error handling, background jobs, and caching.
Explain logging and observability conventions.
Record integration failure behavior and retry strategy.
Identify authorization enforcement points without exposing secrets.

### 10.6 Data engineering references

Document schemas, entities, relationships, and constraints.
Explain migrations, indexes, and transactional behavior.
Record data retention and integrity requirements.
Describe backups and recovery where implemented.
Note data model assumptions and migration risks.

### 10.7 API and integration references

Maintain an inventory of internal and external interfaces.
Record purpose, contracts, authentication method, and ownership.
Describe rate limits, retries, pagination, and error behavior.
Reference sensitive control reviews in `security.md`.
Never record actual tokens, private keys, or passwords.

### 10.8 Algorithms and specialized methods

Document purpose, inputs, outputs, and main processing stages.
Record assumptions, complexity, limitations, and alternatives.
Describe evaluation and validation procedures.
For ML projects, include data lineage, preprocessing, training, metrics, and inference.
For data pipelines, include transformations, scheduling, and failure recovery.

### 10.9 Engineering decisions and research

Compare viable alternatives for significant technical choices.
Consider compatibility, security, maintainability, cost, and performance.
Prefer official documentation and current primary sources.
Record dates and links for consequential external research.
Keep proposed architecture separate from approved architecture.

### 10.10 Testing and operations

Document unit, integration, end-to-end, and security testing approaches.
Record build, lint, type-check, and deployment commands.
Describe CI/CD, monitoring, rollback, and recovery where present.
Track technical debt with impact and priority.
Do not invent deployment success or test coverage.

## 11. security.md — mission

Maintain a practical security reference and ongoing findings register.
Review risks proportionate to the actual system and data sensitivity.
Never expose secret values in documents or final reports.

### 11.1 Security context

Identify assets, sensitive data, trust boundaries, and threat assumptions.
Record security objectives and important external dependencies.
Describe relevant compliance or privacy obligations only when applicable.
Distinguish known protections from planned protections.

### 11.2 Identity and access

Review authentication mechanisms and session lifecycle.
Review authorization at server-side enforcement points.
Assess roles, permissions, and resource ownership checks.
Consider password handling, token storage, and account recovery.
Flag privilege escalation and insecure direct object reference risks.

### 11.3 API and endpoint review

Inventory security-relevant endpoints and methods.
Check authentication and authorization requirements.
Review input validation, output encoding, and error disclosure.
Assess rate limits, request sizes, and abuse controls.
Review CORS and CSRF handling where applicable.
Check file upload and external URL handling where relevant.

### 11.4 Secrets and data protection

Check for hardcoded credentials and committed secrets.
Review environment variable and secret manager usage.
Assess token exposure in logs, URLs, and client bundles.
Review encryption in transit and at rest where relevant.
Consider retention, deletion, backups, and least-privilege access.
Never paste discovered credentials into findings.

### 11.5 Application and infrastructure risks

Assess relevant OWASP categories and project-specific threats.
Review injection, XSS, SSRF, path traversal, and unsafe deserialization where applicable.
Review dependency and supply-chain exposure.
Assess cloud permissions, storage policies, and network exposure.
Review CI/CD secrets and third-party actions.
Do not claim vulnerabilities exist without supporting evidence.

### 11.6 Findings register

Assign a stable identifier to each meaningful finding.
Record affected component, evidence, likelihood, impact, and severity.
Classify as confirmed, suspected, or informational.
Describe remediation and owner if known.
Track open, in progress, mitigated, and verified states.
Record the test or evidence used to verify remediation.

### 11.7 Security validation boundaries

Use safe static inspection and authorized testing.
Do not perform intrusive tests against third-party systems without permission.
Do not install untrusted scanners without approval.
Escalate high-impact issues before unrelated feature work where appropriate.
Update this document after meaningful security-sensitive changes.

## 12. Brand.md — mission

Define what the product represents and how its identity should be expressed visually.
This document owns brand identity; `design.md` owns the product interface experience.
Brand guidance must be specific enough to inform logos, icons, illustrations, and marketing assets.

### 12.1 Brand foundation

Record product name, purpose, audience, and positioning.
Define values, personality, tone, and intended perception.
Identify the qualities that should distinguish the brand.
Separate established identity from proposed creative directions.

### 12.2 Creative direction

Describe visual philosophy and emotional character.
Define aesthetic principles and intentional contrasts.
Record useful references and explain their relevance.
List visual approaches to avoid and why.
Do not use fashionable styles without project-specific justification.

### 12.3 Color identity

Define primary, secondary, accent, neutral, and semantic palettes.
Record HEX values and reusable token names where approved.
Define light and dark variants where applicable.
Explain color roles, combinations, and contrast requirements.
Mark exploratory palettes as proposals.

### 12.4 Typography and visual language

Define brand typefaces, hierarchy, and typographic personality.
Describe illustration, photography, and iconography direction.
Set rules for composition, whitespace, texture, and visual rhythm.
Record licensing or asset constraints when relevant.

### 12.5 Logo and asset briefs

Define logo concept, symbolism, and composition.
Specify wordmark, logomark, icon, and responsive variants.
Describe minimum legibility, clear space, and prohibited treatments.
Provide concise reusable briefs for generating visual assets.
Do not claim generated assets are approved until reviewed.

### 12.6 Brand consistency and evolution

Document approved usage across product and external materials.
Record approved changes and superseded directions.
Coordinate token changes with `design.md` and implementation in `tech.md`.
Avoid changing brand identity as a side effect of routine UI work.

## 13. design.md — mission

Establish a distinctive, functional, research-informed UI/UX direction.
Evaluate the existing interface before proposing redesigns.
Balance originality with clarity, accessibility, usability, and technical feasibility.
Treat design as a product decision process, not merely decorative styling.

### 13.1 User and task understanding

Identify target users, contexts, devices, and primary goals.
Map important user journeys and jobs-to-be-done.
Record user constraints, accessibility needs, and workflow frequency.
Identify high-friction tasks and important decision points.
Distinguish observed user evidence from assumptions.

### 13.2 Existing interface audit

Inspect actual rendered screens when tools permit.
Review navigation, hierarchy, layout, spacing, and typography.
Evaluate color usage, contrast, visual density, and consistency.
Inspect forms, tables, dialogs, feedback, and error states.
Review mobile, tablet, and desktop behavior where relevant.
Assess keyboard navigation, focus, and semantic accessibility.
Record strengths as well as weaknesses.
Do not claim a visual review occurred if only source code was inspected.

### 13.3 Design research

Review relevant comparable products and established interaction patterns.
Consult accessibility guidance and credible UX research.
Examine applicable design systems without copying them wholesale.
Record what works, why it works, and where it may fail here.
Identify opportunities for product-specific differentiation.
Document source links and dates when available.

### 13.4 Direction exploration

Develop more than one viable direction for major redesigns when useful.
Compare visual personality, information density, and navigation patterns.
Consider typography, composition, component geometry, and motion.
Evaluate brand fit, usability, accessibility, implementation effort, and longevity.
Recommend one coherent direction with explicit reasoning.
Do not silently replace an approved direction.

### 13.5 Originality and anti-patterns

Avoid generic dashboards by default when the product needs a different structure.
Avoid repetitive cards, excessive gradients, and decorative glass effects without purpose.
Avoid arbitrary animations, gratuitous whitespace, and trend-driven layouts.
Do not mistake novelty for usability.
Prefer recognizable interaction patterns where they reduce friction.
Express originality through coherent hierarchy, composition, content, and detail.
Ensure differentiation supports the actual user experience.

### 13.6 Information architecture

Define page hierarchy, navigation, and feature grouping.
Map entry points, primary actions, and secondary actions.
Plan search, filters, sorting, and progressive disclosure where relevant.
Identify discoverability risks and redundant navigation.
Keep high-frequency tasks efficient and predictable.

### 13.7 User journeys and interaction flows

For each critical flow, define trigger, steps, and completion criteria.
Specify system feedback, loading, errors, and recovery paths.
Address empty, first-use, offline, and permission-limited states when relevant.
Minimize unnecessary user decisions and repeated inputs.
Preserve consistency across related flows.

### 13.8 Design system and tokens

Translate `Brand.md` into interface-ready tokens.
Define typography scales, spacing, sizing, colors, and radii.
Define borders, surfaces, elevation, shadows, and density.
Specify component states and semantic feedback colors.
Document responsive behavior and theme variants.
Align tokens with actual source implementation when possible.
Avoid contradictory values across code and documentation.

### 13.9 Component specifications

Document reusable buttons, fields, cards, tables, and navigation.
Include dialogs, dropdowns, tabs, tooltips, and notifications where used.
For each major component, define purpose, variants, and states.
Specify keyboard behavior, focus, error feedback, and responsiveness.
Document appropriate use and common misuse.
Prefer reusable patterns over one-off styling.

### 13.10 Frontend implementation direction

Coordinate framework and rendering constraints with `tech.md`.
Define component boundaries and design-system integration.
Specify styling conventions and token management.
Review UI library suitability and customization needs.
Consider loading performance, hydration, and asset weight.
Do not recommend framework replacement solely for aesthetic reasons.

### 13.11 Responsive and adaptive design

Design intentionally for different viewport and input contexts.
Specify navigation transformations and content reflow.
Define touch targets, overflow, text scaling, and dense data behavior.
Do not treat mobile as a miniature desktop layout.
Test realistic content lengths and constrained screens.

### 13.12 Accessibility and inclusive UX

Use relevant WCAG principles and semantic structure.
Ensure appropriate contrast and visible focus.
Support keyboard and assistive-technology interaction.
Design clear labels, instructions, and error messages.
Respect reduced-motion and text scaling preferences.
Treat accessibility as a design input, not a final cosmetic check.

### 13.13 Motion and feedback

Use motion to communicate state, continuity, and causality.
Define duration, easing, and reduced-motion alternatives.
Avoid distracting or performance-heavy transitions.
Ensure loading and success feedback are meaningful.

### 13.14 Prototyping and validation

Use wireframes for structure and prototypes for complex flows.
Inspect rendered implementation when available.
Compare results against approved direction and acceptance criteria.
Check usability, accessibility, responsiveness, and consistency.
Record what was actually tested and what remains unverified.

### 13.15 Design findings and decisions

Maintain findings with evidence, impact, recommendation, and priority.
Record significant design decisions and alternatives.
Distinguish approved direction from experimental concepts.
Track implemented, proposed, deferred, and rejected improvements.
Update this document when workflows, patterns, or design standards change.

## 14. skillchecker.md — mission

Inspect existing agent skills and determine whether additional capabilities are useful.
Research comprehensively but recommend selectively.
Never equate discovering a skill with approving or installing it.

### 14.1 Environment discovery

Complete the mandatory skills-first inventory described in Sections 03A–03E.
Inventory **all accessible skills**, not just skills initially judged relevant.
Record coverage, inaccessible directories, and any limitations.
Maintain a per-task skill selection record with skill name, purpose, stage, and outcome.
Explicitly track Superpowers, multiple design skills, and multiple security skills when present.

Inspect `.agents/skills/` and `.claude/skills/` when present.
Inspect `agents/`, `skills/`, and other supported locations as applicable.
Consider user-level skills only when accessible and authorized.
Record absent or inaccessible locations without pretending they were inspected.

### 14.2 Existing skill inventory

For each skill, record name, location, and intended triggers.
Read its entrypoint and relevant supporting instructions.
Identify scripts, dependencies, permissions, and external access.
Assess maintenance and compatibility when evidence permits.
Identify overlap or conflicts with other skills.

### 14.3 Capability mapping

Map project needs to actual skill capabilities.
Consider frontend, backend, security, testing, deployment, and research.
Include UI/UX, branding, accessibility, and design systems.
Consider project-specific technologies and repeatable workflows.
Do not recommend irrelevant skills merely because they are popular.

### 14.4 Research and evaluation

Prefer official sources and maintained repositories.
Inspect real skill instructions rather than relying on titles.
Evaluate relevance, reliability, quality, permissions, and dependencies.
Consider prompt-injection and supply-chain risks.
Compare expected benefit against setup and maintenance cost.
Record source links and dates when available.

### 14.5 Recommendations register

Record candidate, purpose, source, and relevant workflow.
Include expected benefit, compatibility, risks, and priority.
Use statuses: discovered, recommended, evaluating, approved, installed, rejected, deprecated.
Separate recommended custom skills from third-party skills.
Prefer improving existing skills where appropriate.

### 14.6 Installation and maintenance

Do not run unreviewed installation scripts.
Do not install untrusted skills automatically.
Obtain approval for permissions or external integrations when required.
Validate installed skills with representative workflows.
Reassess when project technologies or recurring tasks change.
Do not promise periodic reviews without a real trigger or automation.

## 14A. architecture.md — structural ownership
Document actual system boundaries, module relationships, data/control flows, deployment topology, schemas and architectural constraints.
Maintain architectural decisions with identifiers, alternatives, rationale, approval, status, and source evidence.
Distinguish current architecture from proposed changes; link API contracts, security controls, and engineering conventions to their owners.
Use verified Graphify findings for navigation and impact analysis; do not duplicate generated graph data.

## 14B. api.md — interface ownership
Inventory internal and external endpoints, events, webhooks, contracts, methods, schemas, authentication, errors, retries, rate limits, pagination, and versioning where applicable.
Link actual OpenAPI or other machine-readable specifications rather than duplicating them; distinguish declared contracts from verified behavior.
Record contract tests, compatibility risks, integration limitations and source paths; never expose credentials.

## 14C. experiments.md — experimental evidence
Record experiment ID, question, hypothesis, method, environment, versions, variables, datasets, criteria, results, limitations and reproducibility commands.
Preserve failed approaches and negative results when useful; distinguish observations from interpretation and recommendations.
Link supporting research, resulting decisions, and active follow-up; do not present prototypes as production features.

## 14D. troubleshooting.md — debugging knowledge
Record issue ID, symptoms, safe error excerpts, affected versions, reproduction, diagnostic evidence, attempted fixes, root cause, verified resolution, workarounds and regression tests.
Distinguish suspected from confirmed causes; record conditions under which fixes apply and mark obsolete solutions.
Consult existing records before repeating investigations; link active blockers to `present.md` and security findings to `security.md`.

## 14E. research.md — research evidence and intelligence
Maintain research questions, scope, methods, sources, retrieval dates, applicable versions, credibility, findings, contradictory evidence, limitations and unresolved gaps.
Cover technical alternatives, academic literature, standards, comparable products, feasibility, cost, scalability, security and design research as relevant.
Prefer primary sources and compare realistic alternatives; distinguish external evidence, project observations, inference and recommendations.
Link experiments for local validation and owner documents for approved decisions; research alone does not authorize implementation.
Revalidate time-sensitive claims when relied upon; record unavailable sources and never fabricate citations or live research.

## 15. AGENTS.md and CLAUDE.md entry points

Keep each entry point short, ideally around 30–60 lines.
Discover and preserve supported Antigravity and other agent-specific instruction conventions when applicable.
Persist mandatory task-level skill routing, freshness checks, graph-assisted retrieval, recovery and synchronization in actual loaded entry points; do not rely on this initialization prompt being reread.
Make skills-first discovery and task-based skill selection a prominent entry-point requirement.
Direct agents to inspect the actual Superpowers, design, and security skills available.
Do not imply that every installed skill must be executed for every task.
Point to `general.md` as the governance reference.
Point to `present.md` as the current-state and handoff reference.
Provide task-based routing to the other specialized documents.
Require actual implementation inspection before substantial changes.
Require validation and relevant documentation synchronization.
Preserve existing valid agent-specific instructions.
Avoid copying the full master prompt into these entry points.
Do not assume all agents automatically load every Markdown document.
Use the agent's supported instruction discovery conventions.

## 16. Cross-document synchronization map

- Structural or data-flow change: update `architecture.md`; review graph freshness, `tech.md`, `api.md`, and `security.md`.
- Interface change: update `api.md`; review contract tests, architecture, security and active work.
- Research: update `research.md`; link approved decisions to their owner documents.
- Experiment: update `experiments.md`; link evidence and resulting decisions.
- Recurring issue or meaningful fix: update `troubleshooting.md`; link regression checks and active blockers.
- Graph refresh or stale graph: update relevant status in `tech.md` and `present.md`.

- Product vision or scope: update `context.md`; review `present.md` and affected plans.
- Feature implementation: update `present.md`; review `context.md` and `tech.md`.
- Architecture change: update `tech.md`; review `security.md` and `present.md`.
- New API integration: update `tech.md`; review `security.md` and `present.md`.
- Authentication change: update `security.md`; review `tech.md` and `present.md`.
- Brand identity change: update `Brand.md`; review `design.md` and `context.md`.
- UI/UX change: update `design.md`; review `Brand.md`, `tech.md`, and `present.md`.
- Component implementation: update `design.md` if a pattern changed; update `present.md`.
- New skill or skill policy: update `skillchecker.md`; review agent entry points.
- Documentation governance change: update `general.md`; reconcile agent entry points.
- Session completion: update `present.md` and any other materially affected documents.

The map identifies possible dependencies, not mandatory edits to every listed file.
Avoid large documentation churn for small changes.

## 17. Standard task execution

### Before implementation

Assess repository, documentation, skill inventory and graph freshness; consult relevant troubleshooting, research and experiment records.

Perform the skills-first discovery checkpoint or consult and refresh its verified inventory.
Read the relevant Superpowers brainstorming/planning skills when applicable.
Read all applicable selected design, security, and domain skills before execution.
Read the relevant agent entry point.
Read `present.md` and applicable sections of `general.md`.
Consult specialized documents based on the task.
Inspect affected code, configuration, and tests.
Clarify acceptance criteria and constraints.
Identify security, design, and compatibility implications.
Plan substantial work and obtain approval where required.

### During implementation

Execute the selected skills' actual procedures when relevant and authorized.
Follow approved architecture and design decisions.
Keep changes within the authorized scope.
Prefer incremental, reversible modifications.
Validate assumptions against actual behavior.
Record meaningful discoveries and decisions.
Avoid introducing dependencies without justification.

### After implementation

Reconcile affected owner documents and graph scope; record skill completion and preserve a recovery checkpoint.

Apply selected testing, review, and verification skill procedures where applicable.
Run relevant tests, checks, and inspections where feasible.
Inspect rendered UI for visual changes when tooling permits.
Record actual results and unresolved limitations.
Update `present.md` and materially affected domain documents.
Report what changed, what was verified, and what remains.

## 18. Quality gates

### Accuracy

Do documents distinguish current implementation from plans?
Are file paths, commands, and dependencies grounded in the repository?
Are unsupported assumptions identified?
Are contradictory statements reconciled or flagged?

### Engineering

Does implementation align with established architecture?
Are dependencies and interfaces documented where necessary?
Were relevant tests or builds performed?
Are breaking changes and migration risks identified?

### Security

Were relevant access controls, secrets, and inputs reviewed?
Are sensitive values excluded from documentation?
Are findings supported by evidence?
Are remediation claims actually verified?

### Brand and design

Does the interface reflect approved brand identity?
Is the experience usable, accessible, and responsive?
Are new patterns coherent with the design system?
Was visual output actually inspected where possible?

### Continuity

Are relevant context, graph and skill records current against actual evidence?
Were required skill procedures executed and incomplete steps preserved?

Can the next agent identify the current task and next action?
Are blockers and pending decisions explicit?
Is historical context preserved without excessive noise?

## 19. Research standards

Research only when it materially improves a decision.
Prefer official technical docs, standards, and primary evidence.
Compare realistic alternatives rather than collecting arbitrary options.
Consider implementation cost, compatibility, maintenance, and security.
For design research, distinguish observed patterns from subjective preference.
For skill research, inspect actual content and execution requirements.
Record source URLs and review dates when available.
State when research could not be performed.
Never fabricate citations, current versions, or community consensus.

## 20. Change control and approval

Classify work as minor, feature, architectural, security-sensitive, design-system, or destructive.
Proceed with ordinary authorized edits using existing conventions.
Seek confirmation before major scope expansion or irreversible changes.
Seek approval before installing untrusted third-party skills or running risky scripts.
Seek approval before replacing approved branding or architectural foundations.
Present alternatives and tradeoffs for consequential decisions.
Do not turn every small edit into an unnecessary approval cycle.

## 21. Documentation freshness and archival

Review affected documents after meaningful implementation changes.
Review `present.md` at the end of substantial sessions.
Reassess `skillchecker.md` after relevant stack or workflow changes.
Reassess `security.md` after security-sensitive changes or dependency findings.
Review `Brand.md` and `design.md` after approved identity or UX changes.
Use review dates to communicate freshness, not to imply automated monitoring.
Archive lengthy history only when it reduces clutter and preserves useful context.
Maintain links to archived material and important decisions.

## 21A. Evidence-based freshness and context rot prevention
At session start, substantial task start, compaction recovery, branch switch, pull, merge, external modification, or meaningful implementation change, assess relevant knowledge freshness.
Compare recorded branch, commit, relevant working-tree changes and source paths with current evidence; review dates alone do not establish accuracy.
Classify relevant records as current, potentially stale, stale, unverified or superseded; identify affected documents, graph scope, skills and assumptions.
Reinspect targeted evidence, reconcile owner documents, refresh graph scope if necessary, and preserve superseded rationale.
Do not silently resolve conflicts between approved intent and actual implementation; flag unresolved discrepancies.
Coordinate shared document and graph writes across agents; reread before writing, preserve concurrent changes, and avoid simultaneous graph regeneration.
Use proportionate incremental checks; never claim background monitoring or automatic synchronization without configured mechanisms.

## 21B. Compaction, handoff and recovery
At meaningful milestones and before anticipated compaction or handoff when supported, persist objectives, constraints, decisions, rejected approaches, changed files, tests, blockers, active plan, incomplete skill steps, graph status and exact next action.
Use existing owner documents rather than duplicating conversation summaries; preserve important rationale independently of chat history.
After recovery reload the applicable entry point, `present.md`, relevant governance and owner documents; compare repository state, reassess skills and graph freshness, resolve contradictions, and resume from verified progress.
Do not assume pre-compaction hooks exist; use milestone checkpoints when interception is unavailable.
Never reconstruct missing decisions as facts or assume another agent inherits the current conversation.

## 22. Initial completion report

Provide a concise project overview grounded in verified evidence.
List documents created, updated, preserved, or blocked.
Summarize current implementation and important unknowns.
Report architecture observations and technical risks.
Report security findings without exposing secrets.
Summarize brand and design direction and meaningful UX opportunities.
Summarize existing skills, gaps, and prioritized recommendations.
Identify contradictions or documentation coverage gaps.
List tests and inspections actually performed with results.
Finish with prioritized next steps and the current `present.md` handoff.
Separate completed work from recommendations.

## 23. Final execution directive

Begin with minimal root and instruction discovery, then complete the skills-first gate before substantive repository inspection.
Determine what is verified, what is intended, and what remains unknown.
Create or reconcile the thirteen documents with project-specific content.
Create or reconcile concise `AGENTS.md`, `CLAUDE.md`, and applicable agent-specific entry points where supported.
Keep brand identity separate from product UI/UX design while maintaining alignment.
Maintain an actionable rolling development snapshot in `present.md`.
Research and evaluate skills without automatically installing them.
Validate the documentation against the actual project and report limitations.
Do not simply paste this master prompt into the generated documents.
After initialization, rely on the short agent entry points and selective document loading for routine work.

---

## Claude Code - Git Attribution and Commit Hygiene

When using Claude Code to prepare Git commits or pull requests, avoid automatically adding Claude or other AI assistants as co-authors unless explicitly requested or required by applicable repository policy.

### Commit and Pull Request Rules

1. Do not append `Co-Authored-By: Claude`, `Co-Authored-By: Claude <noreply@anthropic.com>`, or equivalent AI co-author trailers.
2. Do not add `Generated by Claude Code`, `Authored by Claude`, or comparable AI attribution footers to commit messages or pull request descriptions unless required by policy.
3. Preserve the user's existing Git author and committer configuration; never substitute an AI identity.
4. Write concise commit messages describing actual code or documentation changes.
5. Review the final commit message for unexpected trailers before committing.
6. Check whether hooks or automation add attribution; do not bypass mandatory organizational hooks or policies.
7. Do not change global Git settings, rewrite existing history, or amend previous commits solely to remove attribution without explicit authorization.
8. Respect repository, employer, course, and other applicable disclosure or attribution requirements. This instruction does not authorize concealment where disclosure is required.

### Claude Code Attribution Configuration

Where supported by the installed Claude Code version, set the following properties in the appropriate Claude settings file, merging them with existing settings rather than replacing the file:

```json
{
  "attribution": {
    "commit": "",
    "pr": ""
  }
}
```

Verify the setting against the installed Claude Code version and official documentation before relying on it. Do not claim that it suppresses every possible attribution mechanism.

### Verification

Before committing, inspect the proposed message and the effective Git author and committer identities. After committing, inspect the new commit's metadata if verification is needed. Do not claim that GitHub cannot identify or classify AI-assisted contributions: this policy controls only the attribution text and metadata under the agent's control.
