# Agent Teams — Master Reference Guide

> Source: https://code.claude.com/docs/en/agent-teams
> Claude Code v2.1.32+ required. Experimental feature — enable explicitly.

---

## Quick Setup

```json
// .claude/settings.json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

Or set env var: `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`

---

## Mental Model

```
SUBAGENTS                          AGENT TEAMS
──────────                         ───────────
Lead → spawns workers              Lead → spawns teammates
Workers report back only           Teammates message each other directly
Lead manages all work              Shared task list — self-coordinating
Lower token cost                   Higher token cost
Best: focused tasks                Best: parallel exploration + debate
```

**Rule of thumb:** Use subagents when only results matter. Use agent teams when teammates need to share findings, challenge each other, and coordinate.

---

## Architecture Components

| Component | Role |
|-----------|------|
| **Team lead** | Main Claude Code session — creates team, spawns teammates, coordinates |
| **Teammates** | Separate Claude Code instances, each with own context window |
| **Task list** | Shared work items — teammates claim and complete independently |
| **Mailbox** | Direct messaging system between any agents |

**Storage locations:**
- Team config: `~/.claude/teams/{team-name}/config.json`
- Task list: `~/.claude/tasks/{team-name}/`

Do NOT hand-edit `config.json` — overwritten on every state update.

---

## When to Use Agent Teams

**Strong use cases:**
- Research with multiple angles simultaneously
- New modules/features where teammates own separate pieces
- Debugging with competing hypotheses (adversarial investigation)
- Cross-layer changes: frontend + backend + tests in parallel
- Code review with specialists (security / perf / test coverage)

**Avoid when:**
- Tasks are sequential (single session is better)
- Multiple teammates would edit the same files
- Coordination overhead exceeds parallelism benefit
- Routine or simple tasks (too expensive)

---

## Display Modes

| Mode | How it works | When to use |
|------|-------------|-------------|
| `in-process` (default) | All teammates in main terminal; Shift+Down to cycle | Any terminal |
| `tmux` / split panes | Each teammate in own pane, see all output at once | tmux or iTerm2 |
| `auto` | Split if inside tmux session, in-process otherwise | Default |

```json
// ~/.claude/settings.json — force mode globally
{ "teammateMode": "in-process" }
```

```bash
# Force for single session
claude --teammate-mode in-process
```

**iTerm2 split panes:** install `it2` CLI + enable Python API in iTerm2 → Settings → General → Magic.

**Note:** Split panes NOT supported in VS Code integrated terminal, Windows Terminal, or Ghostty.

---

## Keyboard Navigation (In-Process Mode)

| Key | Action |
|-----|--------|
| `Shift+Down` | Cycle to next teammate |
| `Enter` | View teammate's session |
| `Escape` | Interrupt teammate's current turn |
| `Ctrl+T` | Toggle task list |

---

## Starting a Team — Prompting Patterns

### Basic team creation
```
Create an agent team to [task]. Spawn [N] teammates:
- One focused on [role 1]
- One focused on [role 2]
- One playing devil's advocate
```

### Specify model
```
Create a team with 4 teammates to refactor these modules in parallel.
Use Sonnet for each teammate.
```

### Require plan approval before implementation
```
Spawn an architect teammate to refactor the authentication module.
Require plan approval before they make any changes.
```

### Name teammates for predictable references
```
Spawn teammates named "security", "performance", and "tester" to review PR #142.
```

---

## Task Management

Tasks have states: **pending → in progress → completed**

Tasks can have **dependencies** — blocked tasks auto-unblock when dependencies complete.

**File locking** prevents race conditions when multiple teammates claim simultaneously.

**Lead assigns vs self-claim:**
- Lead assigns: tell lead which task goes to which teammate
- Self-claim: after finishing, teammate picks next unblocked task automatically

**If tasks get stuck:**
```
[teammate-name], your task X appears done — please mark it complete.
```

---

## Hooks for Quality Gates

| Hook | Trigger | Exit code 2 effect |
|------|---------|-------------------|
| `TeammateIdle` | Teammate about to go idle | Sends feedback, keeps teammate working |
| `TaskCreated` | Task being created | Prevents creation, sends feedback |
| `TaskCompleted` | Task being marked complete | Prevents completion, sends feedback |

Use hooks to enforce: test coverage, code review sign-off, linting, etc.

---

## Permissions

- Teammates inherit lead's permission settings at spawn time
- If lead uses `--dangerously-skip-permissions` → all teammates do too
- Can change individual teammate modes **after** spawning
- Cannot set per-teammate modes at spawn time

**Reduce permission prompts:** pre-approve common operations in permission settings before spawning.

---

## Context and Communication

**What teammates load automatically:**
- CLAUDE.md (from working directory — use this for team-wide guidance)
- MCP servers
- Skills
- Spawn prompt from lead

**What teammates do NOT inherit:**
- Lead's conversation history
- Lead's `/model` selection (unless set in `/config` → "Default teammate model")

**Communication mechanics:**
- Messages deliver automatically — lead doesn't poll
- Teammates notify lead when idle/done
- Any teammate can message any other by name
- To reach everyone: send one message per recipient (no broadcast)

---

## Subagent Definitions as Teammates

Define a role once, reuse as both subagent and teammate:

```
Spawn a teammate using the security-reviewer agent type to audit the auth module.
```

**What carries over from subagent definition:**
- `tools` allowlist
- `model`
- Body appended to system prompt

**What does NOT carry over:**
- `skills` frontmatter
- `mcpServers` frontmatter

Team coordination tools (`SendMessage`, task management) always available regardless of `tools` restrictions.

---

## Shutdown and Cleanup

```
Ask the [name] teammate to shut down
```
Teammate can approve (exits gracefully) or reject with explanation.

```
Clean up the team
```
**Always use the lead for cleanup.** Teammates cleaning up may leave resources inconsistent.

Cleanup fails if active teammates still running — shut them down first.

---

## Best Practices

### Team sizing
- **Start with 3-5 teammates** for most workflows
- **5-6 tasks per teammate** keeps everyone productive
- Scale up only when work genuinely benefits from true parallelism
- More teammates = linear token cost increase + coordination overhead

### Task sizing
- Too small → coordination overhead exceeds benefit
- Too large → risk of wasted effort without check-ins
- Just right → self-contained unit with clear deliverable (function, test file, review)

### Context in spawn prompts
Include task-specific details — teammates don't see lead's conversation:
```
Spawn a security reviewer with: "Review src/auth/ for vulnerabilities.
Focus on token handling, session management, input validation.
App uses JWT in httpOnly cookies. Report issues with severity ratings."
```

### Avoid file conflicts
Each teammate should own a **different set of files**. Two teammates editing the same file = overwrites.

### Keep lead waiting for teammates
If lead starts implementing instead of delegating:
```
Wait for your teammates to complete their tasks before proceeding.
```

### Monitor actively
Check in on progress, redirect failing approaches, synthesize findings as they arrive. Unattended teams waste tokens.

### Start simple
First use: research/review tasks with clear boundaries (review a PR, investigate a bug). Lower risk than parallel implementation.

---

## Power Patterns

### Adversarial investigation (best for root cause analysis)
```
Users report [bug]. Spawn 5 teammates to investigate different hypotheses.
Have them talk to each other to disprove each other's theories, like a
scientific debate. Update findings.md with whatever consensus emerges.
```
*Why it works:* Sequential investigation anchors on first plausible theory. Adversarial teammates surface the theory that survives challenge.

### Specialized parallel code review
```
Create an agent team to review PR #142. Spawn three reviewers:
- One focused on security implications
- One checking performance impact
- One validating test coverage
Have them each review and report findings.
```

### Multi-angle exploration
```
I'm designing [system]. Create an agent team to explore from different angles:
one on UX, one on technical architecture, one playing devil's advocate.
```

### Cross-layer parallel implementation
```
Create a team with 3 teammates for [feature]:
- "frontend" teammate owns src/components/ and src/pages/
- "backend" teammate owns src/api/ and src/services/
- "tests" teammate owns all test files
No teammate touches another's files.
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Teammates not appearing | Press Shift+Down; check task complexity; verify tmux in PATH |
| Too many permission prompts | Pre-approve operations in permission settings before spawning |
| Teammate stopped on error | Shift+Down to check output → give instructions or spawn replacement |
| Lead shuts down too early | "Keep going, [X] tasks still pending" |
| Lead implements instead of delegating | "Wait for teammates to finish before proceeding" |
| Task stuck / not marked complete | Tell teammate to mark it, or update manually and tell lead |
| Orphaned tmux session | `tmux ls` → `tmux kill-session -t <name>` |

---

## Limitations (Know Before Building)

| Limitation | Impact |
|-----------|--------|
| No `/resume` or `/rewind` for in-process teammates | After resume, lead may message non-existent teammates → spawn new ones |
| Task status can lag | Dependent tasks may block; nudge teammate or update manually |
| Slow shutdown | Teammates finish current call before shutting down |
| One team at a time per lead | Clean up before creating new team |
| No nested teams | Teammates cannot spawn their own teams |
| Lead is fixed for team lifetime | Cannot promote teammate to lead |
| All teammates start with lead's permissions | Per-teammate permission modes only changeable after spawn |

---

## Token Cost Guidance

- Each teammate = separate context window = independent token usage
- Cost scales **linearly** with teammate count
- Research, review, new features: extra tokens usually worthwhile
- Routine/simple tasks: single session more cost-effective
- Monitor at: `/en/costs#agent-team-token-costs`

---

## Related Features

| Feature | Use when |
|---------|---------|
| [Subagents](/en/sub-agents) | Focused delegation; only result matters; lower cost |
| [Git worktrees](/en/worktrees) | Manual parallel sessions without automated coordination |
| [Hooks](/en/hooks) | Enforce quality gates on task/teammate lifecycle events |
| [Permissions](/en/permissions) | Pre-approve operations to reduce teammate interruptions |
