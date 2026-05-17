# User Prompts

All prompts provided in this session, in order.

---

## Prompt 1

Hey I need you to put this in our local settings in this project:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

---

## Prompt 2

Create a master reference guide for agent teams in a folder called docs. this will be used to help you build better and more effective agents teams in the future.

https://code.claude.com/docs/en/agent-teams#enable-agent-teams

---

## Prompt 3

Goal: Help me clean up this workspace and ensure all documents are accurate, complete, and free of gaps or inconsistencies.

Create an agent team called `research-team` with 3 teammates. Use Sonnet for each teammate.

## Team Members

### 1. Researcher
Search the entire codebase and read `docs/agent-teams-reference.md` thoroughly.

Identify and document **all** of the following:

- Configuration options
- Settings
- CLI flags
- Hooks
- Display modes
- Permission behaviors
- Storage locations
- Task management features

Produce a structured inventory of your findings.

When complete, send your findings to both the Strategist and Critic.

---

### 2. Strategist
Wait until you receive the Researcher's findings.

Based on those findings, develop **5 creative real-world use cases** where agent teams provide clear advantages over subagents or a single session.

For each use case, include:

1. Scenario description
2. Why agent teams outperform alternatives
3. Recommended team structure (roles and number of agents)
4. Expected workflow

When complete, send your use cases to the Critic.

---

### 3. Critic
Wait until you receive outputs from both the Researcher and Strategist.

Critically evaluate both sets of findings and answer:

- Which configuration options are underdocumented?
- Which use cases contain hidden pitfalls or limitations?
- What important information is missing from the reference documentation?
- What recommendations would improve the docs and examples?

Send your critique to both the Researcher and Strategist.

---

## Final Deliverable

After all three teammates have completed their work and exchanged messages, synthesize everything into a final document:

`docs/agent-teams-patterns.md`

Include the following sections:

1. **Configuration Reference** (from Researcher)
2. **Use Case Patterns** (from Strategist)
3. **Gaps & Recommendations** (from Critic)

## Requirements

- Wait for all teammates to finish before writing the final document.
- Ensure the final document is comprehensive, accurate, and actionable.
- Highlight any missing documentation, ambiguities, and best practices.

---

## Prompt 4

Goal: Build a landing page and backend API for a fictional AI startup called "NeuralFlow." The end result should be a working localhost server I can open in a browser to see the landing page, plus a summary document explaining what was built and why each decision was made.

Create a team called "neuralflow" of 3 teammates using Sonnet in split panes mode:

1. Frontend Dev
   - Build a landing page for a fictional AI startup called "NeuralFlow" using the frontend design skill.
   - Create `src/index.html` with:
     - A hero section
     - Features grid (3 features)
     - Pricing table (3 tiers)
     - Contact form
   - Create `src/styles.css` with modern dark theme styling.
   - Make it look polished.
   - When done, message QA saying "frontend complete" and list the files you created.

2. Backend Dev
   - Build a simple Express.js API for NeuralFlow.
   - Run `npm init -y` and install `express`.
   - Create `src/server.js` with these endpoints:
     - `GET /api/features` → returns 3 AI features
     - `GET /api/pricing` → returns 3 tier objects
     - `POST /api/contact` → accepts `name`, `email`, `message` and logs it
   - Create a `README.md` explaining how to run the server.
   - When done, message QA saying "backend complete" and list your endpoints.

3. QA
   - While waiting for teammates, create a test plan in `tests/test-plan.md` outlining what you'll check for both frontend and backend.
   - Once you get messages from both Frontend Dev and Backend Dev:
     - Review their code.
     - Check:
       - Does the HTML reference the correct API endpoints?
       - Does the server handle all routes?
       - Are there any bugs?
     - Write your full test report to `tests/report.md` with pass/fail for each check.
   - Message the team lead with a summary when done.

Final Deliverables:
- Running server at `http://localhost:3000` showing the NeuralFlow landing page
- `tests/report.md` — QA test report with pass/fail results
- `docs/build-summary.md` — A document summarizing what was built, key decisions made, and how to run the project

