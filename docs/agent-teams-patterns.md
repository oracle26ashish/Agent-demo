# Agent Teams — Patterns, Use Cases & Gaps

> Synthesized from research-team (Researcher + Strategist + Critic).
> Companion to `agent-teams-reference.md`. Use this for architecture decisions, team design, and knowing where the docs have holes.

---

## Table of Contents

1. [Configuration Reference](#1-configuration-reference)
2. [Use Case Patterns](#2-use-case-patterns)
3. [Gaps & Recommendations](#3-gaps--recommendations)

---

## 1. Configuration Reference

*Exhaustive inventory produced by the Researcher.*

### 1.1 Environment Variables

| Variable | Purpose | Values | Default |
|---|---|---|---|
| `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` | Enable agent teams | `"1"` / unset | Unset (disabled) |

Set in `.claude/settings.json` (project-level) or shell environment:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

**Version requirement:** Claude Code v2.1.32+. Check: `claude --version`

---

### 1.2 settings.json Keys

| Key | Scope | Purpose | Values | Default |
|---|---|---|---|---|
| `env.CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` | Project or user | Enable feature | `"1"` | Unset |
| `teammateMode` | User (`~/.claude/settings.json`) | Global display mode | `"in-process"`, `"tmux"`, `"auto"` | `"auto"` |

**Default teammate model:** Set via `/config` → "Default teammate model" (interactive only — not a `settings.json` key, not automatable in CI/CD). Choose "Default (leader's model)" to have all teammates follow the lead's current model.

---

### 1.3 CLI Flags

| Flag | Scope | Effect |
|---|---|---|
| `--teammate-mode <mode>` | Per-session | Override display mode for current session only |
| `--dangerously-skip-permissions` | Lead process | Bypasses all permission prompts AND propagates to every teammate |

> **Warning:** `--dangerously-skip-permissions` removes sandboxing from all spawned teammates simultaneously. In a 5-teammate team, this is 5 independent agents with no permission gates. Pre-approve specific operations in `settings.json` instead.

```bash
claude --teammate-mode in-process
claude --teammate-mode tmux
```

---

### 1.4 Hooks

| Hook | Fires When | Exit Code 2 Effect | Exit Code 0 Effect |
|---|---|---|---|
| `TeammateIdle` | Teammate is about to go idle | Sends feedback to teammate, keeps it working | Teammate goes idle normally |
| `TaskCreated` | Task is being created | Prevents creation, sends feedback to requester | Task created normally |
| `TaskCompleted` | Task is being marked complete | Prevents completion, sends feedback to requester | Task transitions to completed |

**Hook configuration pattern** (in `settings.json`):

```json
{
  "hooks": {
    "TeammateIdle": [{ "command": "/path/to/idle-check.sh" }],
    "TaskCreated": [{ "command": "/path/to/task-gate.sh" }],
    "TaskCompleted": [{ "command": "/path/to/completion-gate.sh" }]
  }
}
```

**Use hooks for:**
- Enforcing test coverage before task completes
- Requiring file:line evidence in audit outputs
- Enforcing code review sign-off gates
- Keeping research agents working until Lead signals completion

**Known gaps in hook documentation** (see §3):
- Exit codes beyond 0 and 2 are undefined
- Feedback payload format (stdout? JSON schema?) is unspecified
- Hook timeout behavior is undocumented
- Environment variables injected into hook context are not documented

---

### 1.5 Display Modes

| Mode | Behavior | Terminal Compatibility |
|---|---|---|
| `in-process` | All teammates in main terminal; Shift+Down to cycle | All terminals |
| `tmux` | Each teammate in its own pane; simultaneous visibility | tmux, iTerm2 + `it2` CLI |
| `auto` | Uses tmux if already inside a tmux session; in-process otherwise | Inherits from detected environment |

**NOT supported for split panes:** VS Code integrated terminal, Windows Terminal, Ghostty.

**Keyboard shortcuts (in-process mode):**

| Key | Action |
|---|---|
| `Shift+Down` | Cycle to next teammate |
| `Enter` | View teammate's full session |
| `Escape` | Interrupt teammate's current turn |
| `Ctrl+T` | Toggle task list |

**iTerm2 setup for split panes:**
1. Install `it2` CLI
2. Enable Python API: iTerm2 → Settings → General → Magic → Enable Python API

**Decision guide:**
- Need to monitor all teammates simultaneously → use `tmux`
- In VS Code / Windows Terminal / Ghostty → must use `in-process`
- Running headless or in CI → use `in-process`
- Incident response or live audit → mandate `tmux` (cycling Shift+Down is insufficient under pressure)

---

### 1.6 Permission Behaviors

| Behavior | Detail |
|---|---|
| Inheritance at spawn | All teammates receive lead's permission settings at spawn time |
| `--dangerously-skip-permissions` | Propagates to all teammates automatically |
| Post-spawn changes | Individual teammate permission modes can be changed after spawn |
| At-spawn-time differentiation | NOT possible — all teammates start identical |
| Best practice | Pre-approve common operations in `settings.json` before spawning to reduce interrupt noise |

---

### 1.7 Storage Locations

| Path | Contents | Safe to Edit? |
|---|---|---|
| `~/.claude/teams/{team-name}/config.json` | Team state, session IDs, pane IDs, teammate list | NO — overwritten on every state update |
| `~/.claude/tasks/{team-name}/` | Task files — states, dependencies, lock artifacts | Cautiously — manual task status edits are a documented recovery action for stuck tasks |

**Do not pre-author `config.json`.** Claude generates it at team creation. Manual edits are overwritten immediately.

**Note:** There is no project-level team config. `.claude/teams/teams.json` in a project directory is treated as an ordinary file — not configuration.

---

### 1.8 Task Management

**Task states:** `pending → in progress → completed`

| Feature | Behavior |
|---|---|
| Dependencies | Tasks with unmet dependencies are blocked; auto-unblock when dependencies complete |
| Self-claim | After finishing, a teammate automatically picks the next unblocked, unclaimed task |
| Lead assigns | Lead can explicitly assign a task to a named teammate |
| File locking | Prevents race conditions when multiple teammates claim simultaneously |
| Hook gates | `TaskCreated` can veto creation; `TaskCompleted` can veto completion |

**Recovering a stuck task:**
```
[teammate-name], your task X appears done — please mark it complete.
```
Or manually update the task file in `~/.claude/tasks/{team-name}/` (schema undocumented — see §3).

**Sizing tasks:**
- Too small → coordination overhead > benefit
- Too large → teammates work too long without check-ins
- Right → self-contained unit with a clear deliverable (a function, a test file, an audit section)
- Target: 5–6 tasks per teammate

---

### 1.9 Communication and Messaging

| Behavior | Detail |
|---|---|
| Delivery | Automatic — no polling required |
| Idle notification | Teammates notify lead automatically when going idle |
| Targeting | Any teammate can message any other by name |
| Broadcast | NOT available — send individual messages per recipient |
| Message ordering/guarantees | Undocumented (see §3) |

**Name teammates explicitly** to enable reliable cross-agent messaging:
```
Spawn teammates named "security", "performance", and "tester" to review PR #142.
```

---

### 1.10 Subagent Definition Integration

When a subagent definition runs as a teammate:

| Attribute | Carries Over? |
|---|---|
| `tools` allowlist | YES |
| `model` | YES |
| Body / system prompt content | YES — appended to teammate's system prompt |
| `skills` frontmatter | **NO** — silently dropped |
| `mcpServers` frontmatter | **NO** — silently dropped |

> **Critical:** `skills` and `mcpServers` are silently dropped with no warning. If your subagent definitions rely on these (e.g., MCP tools for cloud API access, specialized skills), configure them at the team level via project and user settings instead.

Team coordination tools (`SendMessage`, task management) are always available regardless of `tools` restrictions.

---

### 1.11 Known Limitations

| Limitation | Practical Impact | Mitigation |
|---|---|---|
| No `/resume` or `/rewind` for in-process teammates | After session resume, lead may message non-existent teammates | Spawn fresh teammates |
| Task status can lag | Dependent tasks stay blocked even when deps are done | Nudge teammate or manually update task file |
| Slow shutdown | Teammate finishes current API call before shutting down | Allow time; no force-kill documented |
| One team at a time per lead | Cannot run two simultaneous teams | Clean up fully before creating a new team |
| No nested teams | Teammates cannot spawn their own teams | Design flat team hierarchies |
| Lead is fixed | Cannot promote teammate to lead or transfer leadership | Plan team structure before spawning |
| Permissions set at spawn | All teammates start with lead's permissions; differentiation only post-spawn | Pre-approve in settings; adjust individually after spawn |
| No broadcast messaging | Must message each recipient individually | Send targeted messages; design messaging loops into workflow |
| Split panes not universal | VS Code, Windows Terminal, Ghostty unsupported | Use `in-process` in these environments |
| `skills`/`mcpServers` silently dropped | Subagent definitions lose specialized tooling | Configure at project/user settings level |
| File conflicts from concurrent editing | Two teammates editing the same file = overwrites | Design tasks so each teammate owns distinct files |
| Linear token cost | Cost scales with teammate count | Start with 3–5 teammates; use smaller models for high-volume agents |
| No teammate crash recovery docs | Unknown state after a teammate dies unexpectedly | Monitor actively; manually reassign tasks |

---

## 2. Use Case Patterns

*Developed by the Strategist. Pitfalls annotated by the Critic.*

---

### Pattern 1: Zero-Downtime Database Schema Migration

**When to use:** Migrating schema across many tables and microservices where FK constraints and ORM models have cascading dependencies.

**Why agent teams beat alternatives:**
- Single session: context window collapses under 200+ tables + 40 microservices
- Subagents: cannot alert each other when a constraint change in Cluster A invalidates Cluster B's assumptions already made 30 minutes ago
- Agent teams: `SendMessage` enables real-time cross-cluster FK conflict alerts; `TeammateIdle` hook redirects the fastest cluster to help the slowest

**Team structure (5 agents):**

| Role | Owns |
|---|---|
| Lead / Schema Architect | Canonical schema diff, conflict arbitration, final migration sequencing |
| Service Cluster A | Services 1–N: ORM updates, migration files, test fixtures |
| Service Cluster B | Services N+1–M: same scope |
| Service Cluster C | Services M+1–end: same scope |
| Rollback Validator | Writes and dry-runs rollback scripts; blocked until all clusters done |

**Workflow:**
1. Lead analyzes schema diff, produces dependency graph, creates tasks with dependency: Rollback Validator blocked until all clusters complete
2. Cluster agents start in parallel; when cross-cluster FK found → direct message to affected teammate
3. Lead updates task dependencies dynamically on conflict reports
4. Rollback Validator auto-unblocks when all clusters mark complete; runs rollback dry-runs immediately
5. `TaskCompleted` hook validates each migration includes `up` + `down` before closing

**Prompting pattern:**
```
Create an agent team called schema-migration with 5 teammates:
- "schema-lead" (me as lead): owns schema diff and conflict arbitration
- "cluster-a": migrate services 1-14, ORM and migration files
- "cluster-b": migrate services 15-28
- "cluster-c": migrate services 29-40
- "rollback": write and dry-run rollbacks for every migration; start after all clusters complete
Use Sonnet for each teammate. Require plan approval for cluster agents before they write any files.
```

**Pitfalls:**
- Clusters will encounter shared tables (audit tables, join tables). Assign explicit ownership to one cluster per shared table; others reference but do not edit
- `TaskCompleted` hook can validate syntax (up/down present) but not semantic correctness — still requires lead review
- Three parallel agents on a large codebase has significant token cost — budget accordingly

---

### Pattern 2: Compliance Audit Trail Generation (SOC 2 / ISO 27001)

**When to use:** Multi-criteria compliance audit where evidence across criteria must be internally consistent and cross-referenced.

**Why agent teams beat alternatives:**
- Subagents: a PII finding in Privacy silently contradicts the Security criterion's evidence; contradiction only discovered at final merge — too late
- Agent teams: criteria agents send real-time cross-criterion alerts; Lead maintains a conflict log; final report is internally consistent

**Team structure (4 agents):**

| Role | Owns |
|---|---|
| Lead Auditor | Report structure, conflict resolution, final consistency pass |
| Security Criterion | Access controls, encryption, vulnerability management |
| Availability Criterion | Uptime SLAs, incident response, capacity planning |
| Confidentiality & Privacy | PII handling, data retention, consent flows |
| Infra Evidence Collector | Reads all IaC; produces raw evidence artifacts (no criteria — pure sourcing) |

**Workflow:**
1. Infra Evidence Collector starts immediately (no deps); produces structured evidence registry as task artifacts
2. Criteria agents read from evidence registry rather than re-reading raw IaC
3. Cross-criterion alerts: when Privacy finds PII in logs → messages Security with specific ref
4. `TaskCompleted` hook: every section requires at least one `file:line` reference (enforces evidence-backed claims)
5. Lead does final pass for internal consistency

**Pitfalls:**
- Teammates inherit lead's permissions — if lead process lacks cloud credentials, Infra Collector silently fails. Set cloud credentials in lead's environment before spawning
- `mcpServers` from subagent definitions are silently dropped — configure cloud access MCP servers in project `settings.json` instead
- Hook validates format, not semantic correctness — lead must verify evidence actually supports each claim

---

### Pattern 3: Production Incident Response (Real-Time Root Cause)

**When to use:** Multi-service latency spike or outage where root cause is ambiguous and investigation across layers must be parallel.

**Why agent teams beat alternatives:**
- Sequential investigation anchors on first plausible theory
- Subagents report back after completion — too slow; findings arrive after redundant investigation is already done
- Agent teams: Data Layer agent's discovery immediately redirects Application and CDN agents before they waste more time

**Team structure (5 agents):**

| Role | Owns |
|---|---|
| Lead / Incident Commander | Timeline, hypothesis tracking, runbook, post-mortem |
| Frontend / CDN | Edge cache hit rates, CDN logs, client-side errors |
| Application Layer | API logs, request traces, deployment diff |
| Data Layer | DB slow query log, connection pool, cache hit rates |
| External / Payments | Payment processor latency, webhooks, circuit breaker state |

**Workflow:**
1. All four investigator tasks start in parallel — no dependencies
2. Each investigator targets a 5-minute window for first status message to Lead
3. First agent to identify root cause candidate → immediately messages Lead AND all other teammates
4. Other agents pivot from "find root cause" to "confirm recovery after fix"
5. `TeammateIdle` hook on Data Layer: after root cause confirmed, keep agent working on permanent fix recommendation
6. Lead writes post-mortem as recovery is validated

**Prompting pattern:**
```
P99 latency spike in checkout service. Create an agent team called incident-response with 4 teammates:
- "cdn": investigate CDN and edge cache
- "app": investigate checkout API logs and recent deploys
- "data": investigate database slow queries and connection pool
- "payments": investigate payment processor API latency
Use tmux mode so I can monitor all four simultaneously. Each teammate: send a first-findings message to "incident-lead" within your first few tool calls.
```

> **Use `tmux` mode for incidents.** Cycling through teammates with Shift+Down is too slow during active incidents. You need simultaneous visibility.

**Pitfalls:**
- `TeammateIdle` fires on idle state, not on a timer — cannot enforce "report within 5 minutes." Use prompt instructions ("send a message after your first 3 tool calls") instead of hooks for deadline enforcement
- Using `TeammateIdle` to keep an agent perpetually active risks an infinite loop if the hook cannot distinguish "genuinely done" from "stuck" — add an explicit completion condition in the hook script
- One team per lead blocks all other agent team work during the incident

---

### Pattern 4: Personalized Onboarding Curriculum Generation

**When to use:** New engineer joining a large, complex codebase where a generic README is insufficient and context must be tailored to their background.

**Why agent teams beat alternatives:**
- Architecture walkthrough and starter tasks must reference the same service names, entity names, and patterns — subagent outputs are siloed and produce inconsistent material
- Agent teams produce internally coherent curriculum: Starter Task Curator explicitly reads Architecture Mapper's service names before curating tasks

**Team structure (5 agents):**

| Role | Owns |
|---|---|
| Curriculum Lead | Final doc, sequencing, background adaptation, cross-references |
| Architecture Mapper | Service topology, dependency graph, data flows, criticality tiers |
| Code Pattern Analyst | Idioms, conventions, anti-patterns, test patterns |
| Domain Model Expert | Business entities, bounded contexts, domain glossary |
| Starter Task Curator | 5–10 first-issue recommendations with context briefs; blocked on all three researchers |

**Workflow:**
1. Researchers (Architecture, Pattern, Domain) run in parallel — no mutual dependencies
2. Curriculum Lead ingests engineer's background; creates tasks with explicit dependency: Curator blocked until all three researchers done
3. Each researcher produces task artifacts (not just completion notices) that Curator reads directly
4. Curator produces task briefs that cross-reference Architecture's service names and Domain's entity names
5. Lead assembles final curriculum with accurate cross-references

**Pitfalls:**
- `skills` from subagent definitions are silently dropped — if research agents rely on specialized skills, configure them in project `settings.json`
- Linear token cost is severe on a 500k-line codebase; use Haiku for high-volume search agents and Sonnet for synthesis roles
- If any one researcher hangs (stuck task — known limitation), the Curator never unblocks; monitor task list actively and nudge stuck agents

---

### Pattern 5: API Contract Migration Across a Consumer Ecosystem

**When to use:** Breaking API change where consumers across internal services, SDKs, and enterprise integrations must each be audited before a compatibility shim can be designed.

**Why agent teams beat alternatives:**
- 28 consumers × full audit = context collapse for single session
- Subagents: shim is designed without real usage data from all auditors; siloed outputs produce inconsistent migration guides across SDK languages
- Agent teams: real-time usage pattern sharing means shim architect incorporates actual patterns (not assumed) before implementation begins

**Team structure (5 agents):**

| Role | Owns |
|---|---|
| Migration Lead | Migration standard doc, consistency review, shim API surface approval |
| Internal Services Auditor | All internal microservices: find deprecated field usages, write migration steps |
| SDK Auditor | All open-source SDKs: per-SDK migration guides |
| Enterprise Integration Auditor | All enterprise customer repos: audit + customer-facing migration notices |
| Shim Architect | v2→v3 compatibility shim; blocked until all three auditors complete |

**Workflow:**
1. Lead writes migration standard doc first (field mappings, semantic changes, error behavior) — shared as task artifact
2. Three auditors run in parallel; each produces structured audit per consumer
3. When auditor finds unusual usage (e.g., deprecated field persisted to disk) → immediate message to Lead and Shim Architect with file:line reference
4. Lead updates migration standard based on real findings; Shim Architect reads updates as they arrive
5. `TaskCompleted` hook enforces structured audit format: consumer name, deprecated field count, usage type classification, file:line reference — prevents unblocking shim on a low-quality audit
6. Shim Architect auto-unblocks; designs shim based on accumulated real usage data

**Pitfalls:**
- `mcpServers` from subagent definitions silently dropped — auditors needing GitHub API, package manager APIs, or service registries must have MCP configured at project/user settings level
- If any auditor hangs, Shim Architect never unblocks; with a 45-day deprecation deadline this is critical — monitor actively and use manual task file recovery if needed
- `TaskCompleted` hook enforces format, not semantic completeness — a valid-format audit can still miss breaking changes; Lead must spot-check
- Concurrent auditors appending to shared files (beyond task state) is not covered by file locking guarantees — design auditors to write individual output files, not a shared one

---

## 3. Gaps & Recommendations

*Critical evaluation produced by the Critic.*

---

### 3.1 Critical Gaps (Act On These First)

#### `mcpServers` and `skills` Silently Dropped — No Warning

When a subagent definition runs as a teammate, `mcpServers` and `skills` frontmatter fields are silently dropped. This is the highest-severity undocumented behavior. Teams designed around MCP-backed subagents will appear to work but have no access to the expected tools.

**Missing from docs:**
- No callout warning in the subagent definition section
- No workaround documentation (configure at project/user `settings.json` instead of subagent frontmatter)
- No indication of whether this is a temporary limitation or permanent design

**Recommendation:** Add a prominent warning box to the subagent definition integration section:
> "Warning: `skills` and `mcpServers` declared in subagent definition frontmatter are not propagated to teammates. Configure these at the project or user settings level."

---

#### Hook Reference Page Doesn't Exist

Three hook types are documented by name, but the information needed to actually write hooks is absent:

| Missing | Impact |
|---|---|
| Exit code table (0 = allow? 1 = fatal?) | Hook authors guess |
| Environment variables injected into hook context | Cannot know what data is available (task ID, team name, teammate ID, message content) |
| Feedback payload format (stdout? JSON?) | Cannot structure hook output correctly |
| Timeout configuration | Hung hooks may block teammates indefinitely |
| Working examples for each hook type | No reference implementation |

**Recommendation:** Create a dedicated hook authoring reference with all of the above, plus minimal working Bash examples for each of the three hook types.

---

#### Task File Schema Undocumented

The only documented recovery for stuck tasks is to manually update task files in `~/.claude/tasks/{team-name}/`. But the file format is entirely undocumented — no field names, no valid values, no indication of which fields are safe to edit.

**Recommendation:** Document the task file JSON schema with:
- All fields and valid values
- Which fields can be safely edited
- Step-by-step recovery procedure for a stuck task

---

### 3.2 High-Priority Gaps

#### `--dangerously-skip-permissions` Propagation — Needs Prominent Warning

Currently a table entry. Deserves a callout box:
> **Warning:** `--dangerously-skip-permissions` removes permission sandboxing from ALL spawned teammates simultaneously. In a multi-teammate team, this means N independent agents with no permission gates. Pre-approve specific operations in `settings.json` instead.

---

#### No Teammate Crash Recovery Documentation

What happens when a teammate process dies unexpectedly?
- Does its task revert to pending automatically?
- Does the team continue, or halt?
- Is there automatic restart?

None of this is documented. Given that teammates can be long-running (large codebase exploration, multi-day audits), crash recovery is not a corner case.

**Recommendation:** Document expected state after unexpected teammate termination and the recovery procedure.

---

#### `auto` Display Mode Resolution Behavior Underspecified

Documented as "tmux if inside tmux session, in-process otherwise." Unanswered:
- Does it detect iTerm2 separately from tmux?
- What if tmux is installed but no session is active?
- Is detection at spawn time or per-command?
- What happens if `tmux` mode is forced but tmux is unavailable — silent fallback or fatal error?

---

#### Inter-Teammate Messaging Semantics Undocumented

For workflows that depend on real-time cross-agent communication (incident response, cascading dependency alerts), these questions matter:

- Message delivery guarantee: exactly-once, at-least-once, or best-effort?
- Is there a message queue? What happens if a teammate is busy when a message arrives?
- Is there a message size limit?
- What is the approximate round-trip latency?

---

#### Default Teammate Model Not Automatable

Set only via `/config` interactive UI. Cannot be configured in `settings.json` or passed as a CLI flag. Teams in CI/CD or headless environments have no way to set the default programmatically.

**Recommendation:** Add `defaultTeammateModel` as a `settings.json` key, or document the CI/CD workaround (always specify model in spawn prompt).

---

### 3.3 Medium-Priority Gaps

#### No Compatibility Matrix

What models can teammates use? Can you mix models (Haiku for high-volume search, Opus for synthesis)? Which deployment modes support agent teams (Enterprise, claude.ai, API)? What is the minimum Claude Code version?

Only the minimum version (v2.1.32) is documented.

---

#### No Token Cost Estimation Guidance

Each teammate is a separate context window with independent token consumption. The docs say costs "scale linearly" but provide no framework for estimation or decision-making.

**Recommendation:** Add approximate formula and breakeven guidance:
- Approximate: `teammates × avg_context_size × task_count`
- Guidance on using smaller models (Haiku) for high-volume research agents
- Breakeven: when does a 3-teammate team beat a single long-context session?

---

#### No Resilience Patterns Section

Standard failure modes with no documented recovery:

| Failure | Gap |
|---|---|
| Stuck dependency chain | Recovery requires knowing task file schema (undocumented) |
| Partial team completion (lead exits early) | Behavior on re-entry not documented |
| Single slow auditor blocking shim architect | No timeout or escalation path documented |

---

### 3.4 Pitfalls by Use Case (Quick Reference)

| Use Case | Primary Pitfall | Root Cause |
|---|---|---|
| Schema Migration | Shared tables (audit, join) cause file conflicts | File conflict limitation; no auto-detection |
| SOC 2 Audit | Cloud credentials not inherited by Infra agent | Permissions inherited, but env vars must be in lead's environment |
| Incident Response | TeammateIdle hook misused as deadline timer | Hook fires on idle state, not elapsed time |
| Onboarding Curriculum | Skills dropped from subagent definitions | Silent `skills` frontmatter drop |
| API Migration | Shim Architect blocked indefinitely by stuck auditor | No timeout/escalation for stuck task dependencies |

---

### 3.5 Anti-Patterns to Avoid

**Broadcast via single message.** There is no broadcast primitive. Sending "tell everyone X" to the lead may or may not reach all teammates. Always send individual targeted messages.

**Using TeammateIdle for deadline enforcement.** The hook fires on idle state, not time. If a teammate is busy working, it never fires. Use prompt instructions ("message the lead after your first 3 tool calls") instead.

**Editing `config.json` by hand.** Overwritten on every state update. Use task files for shared state between agents.

**Assuming subagent definition MCP tools carry over.** They don't. Configure MCP at project/user level.

**Concurrent agents writing to the same output file.** File locking covers task state, not general I/O. Give each agent its own output file; let the lead aggregate.

**Spawning large teams for routine tasks.** Linear token cost scaling makes agent teams expensive. Single session or subagents are more cost-effective for sequential or simple work.

**Not specifying display mode for monitoring-intensive workflows.** In-process mode with Shift+Down cycling is inadequate for incident response or live audit work. Always specify `--teammate-mode tmux` when you need simultaneous visibility.

---

### 3.6 Recommended Documentation Improvements

| Priority | Recommendation |
|---|---|
| Critical | Hook authoring reference: exit codes, env vars, feedback format, timeout, examples |
| Critical | Task file schema documentation for manual recovery |
| Critical | Prominent warning for `mcpServers`/`skills` silent drop with workaround |
| High | `--dangerously-skip-permissions` callout box warning |
| High | Teammate crash recovery documentation |
| High | Anti-pattern examples in each use case |
| Medium | `auto` mode resolution decision tree |
| Medium | Inter-teammate message delivery semantics |
| Medium | `defaultTeammateModel` as a `settings.json` key |
| Medium | Token cost estimation framework |
| Medium | Compatibility matrix (models, Claude Code versions, deployment modes, terminals) |
| Medium | Resilience patterns section (stuck deps, partial completion, crash recovery) |
