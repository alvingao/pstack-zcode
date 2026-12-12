---
name: setup-pstack
description: Configure which models pstack delegates use per role and at what reasoning effort. Delegates inherit the session model by default; pin routes in agent definitions. Use for /setup-pstack, "configure pstack models", "pstack budget", or changing pstack's model choices.
---

# Setup pstack

This harness has no rule file and no per-call model field. Every pstack delegate runs on the session model. Pinning a route means copying an agent definition and giving it `model:` and `thoughtLevel:` frontmatter.

## Steps

### 1. Detect the available routes

Run `ListModels`. It lists the routes this host has configured as `providerId/modelId`, each with the reasoning levels it accepts. That is the dependable source. If it reports nothing usable, say so, leave every delegate on the session model, and continue at step 4 with effort-only advice. Never invent a provider, model, or level.

### 2. Load current state

Check `~/.zcode/agents/` and `<workspace>/.zcode/agents/` for copies of `poteto-agent.md` or `comment-sicko.md`. A same-named copy at user or workspace scope shadows the plugin's definition, and its `model:` and `thoughtLevel:` frontmatter are the current pinning. Read what you find and treat those values as the user's choices. With no copies, every delegate inherits the session model.

### 3. Ask for a budget

Use `AskUserQuestion` rather than free text. Offer these three options with these exact labels, and name the pinning found in step 2 when one exists. With none, say that the standing rule already holds: code and judgment at high effort, exploration at low.

- `large — high effort for code and judgment, low for exploration`
- `medium — high effort for code, low everywhere else`
- `small — low effort everywhere`

The budget names the effort a pinned role gets and what every brief asks for.

### 4. Pin routes or keep the default

Ask whether to pin routes at all. Prefer `AskUserQuestion`. When they keep the default, apply the budget as advice in each brief and skip to step 6. When they pin:

1. Copy `<pstack-root>/agents/poteto-agent.md` (and `comment-sicko.md` when the user wants its reviews pinned too) into `~/.zcode/agents/` for every workspace or `<workspace>/.zcode/agents/` for this project only. Ask which scope.
2. Set the copy's frontmatter to a route `ListModels` reported and the budget's effort:

   ```
   model: <providerId/modelId>
   thoughtLevel: <effort>
   ```

One pinned definition covers every role that spawns it, so separate code, judgment, and exploration by effort in each brief, not by model. Panel seats that upstream spreads across vendors run on one model here; differing briefs keep verdicts independent, but tell the user that vendor diversity is reduced.

### 5. Validate

Every `model:` written must be a route `ListModels` reported, and every `thoughtLevel:` a level that route accepts. Never write one it did not report; stop and ask again. A route the provider rejects at spawn time is a reportable error, not something to retry; report it and fall back to the session model.

### 6. Confirm

Tell the user where the copies live, that they shadow the plugin's definitions and apply to new sessions, and that deleting a copy falls back to the session model. Re-running this skill updates the copies.

### 7. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a `verify-*` skill, or an existing harness). If not, offer once: "want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with /create-verification-skill." On yes, invoke `/create-verification-skill` with the `Skill` tool; if the catalog refuses it, read `<pstack-root>/skills/create-verification-skill/SKILL.md` and follow it. On no, move on without pushing.

### 8. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill that runs a model checker, a proof, or another verifier against the code). If not, offer once: "want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with /create-formal-verification-skill." On yes, invoke `/create-formal-verification-skill` with the `Skill` tool; if the catalog refuses it, read `<pstack-root>/skills/create-formal-verification-skill/SKILL.md` and follow it. On no, move on without pushing.
