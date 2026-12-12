# Set up pstack

> **ZCode note:** this is an upstream pstack guide page written for Cursor. On ZCode, map Cursor terms with [`docs/harness/zcode.md`](../harness/zcode.md); substitutions for this port are already applied below. Commands use `/name` without a prefix.

In this page you install the plugin, review the model routing, and run your first task. Setup is one command plus a short conversation.

## Install the plugin

In ZCode, open **Plugin Marketplace → Add → Add Plugin Marketplace**, and add this repository (or `https://github.com/alvingao/pstack-zcode`) as a marketplace. Open **Personal → pstack-zcode → pstack (ZCode port)** and click **Install**, then start a new session so the skill catalog is assembled. The installed package lives under `~/.zcode/cli/plugins/cache/<marketplace>/<plugin>/<version>/`.

## Pick your models

Run:

```text
/setup-pstack
```

[`/setup-pstack`](../../skills/setup-pstack/SKILL.md) reviews the model routing with you. On ZCode there is no model rule file: an `Agent` spawn takes no model, so by default every delegate runs on the session model, and effort routing does the work a reasoning budget used to do — keep code and judgment at high effort and exploration at low by saying so in each brief. A route the provider rejects is a reportable error, not something to retry blindly; report it and continue on the session model.

To pin a route per role, copy `agents/poteto-agent.md` (or `agents/comment-sicko.md`) from the installed plugin's root into `~/.zcode/agents/` (every workspace) or `<workspace>/.zcode/agents/` (one project), then set its `model:` and `thoughtLevel:` frontmatter to a route `ListModels` reports. A same-named definition at user or workspace scope shadows the plugin's. Panel seats (`arena`, `swarm`, `interrogate`) that upstream spreads across vendors all take that route, so vendor diversity is reduced; the briefs still differ, so verdicts stay independent.

You only override what you care about. A role with no pinned route runs on the session model. To unpin a role, delete its copied definition, and start a new session so the routing applies.

## Accept the verification offers, or don't

At the end of setup, `/setup-pstack` looks for a way to prove app behavior in your project, either a `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with [`/create-verification-skill`](../../skills/create-verification-skill/SKILL.md).

Say yes and it writes `.zcode/skills/verify-<app>/`, a project-local skill that teaches agents to drive your app the way a user does. It proves the skill works once before handing it over. Say no and setup moves on. You can run `/create-verification-skill` yourself any time. [Verify and ship](./06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to pstack, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

Then setup offers once to generate a formal verification skill with [`/create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md), unless the project already has one. Tests check the cases someone thought to write. A formal verification skill checks one key property of your code, such as "a job never runs twice at once", in every case within a stated scope. Say yes when your code has concurrency, retries, a state machine, or a parser, where a bug is costly and tests rarely reach the case that breaks. Otherwise say no, and run it later if that changes. [Verify and ship](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers it.

After setup, start a new session so any pinned routes apply.

## Keep the cost in check

pstack spends extra tokens on subagents and review panels. That's the price of the rigor. To spend fewer:

- Pin cheaper routes on the agent definitions for the code roles. A strong model in the main session with cheaper, faster routes in the code roles is a good split.
- Leave a role unpinned so it runs on the session's own model.
- Run smaller panels and swarms when the decision is cheap. Each seat is one subagent.
- Save `/poteto-mode` for work that needs rigor. A small, obvious edit doesn't.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
/poteto-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

Watch the todo list. Its first items are the matched playbook's steps copied in, the Feature playbook for this prompt.

From here you can type normal follow-ups. To keep `/poteto-mode` on for the whole session, run `/pstack-mode on`. The state is a per-session file at `<workspace>/.zcode/pstack-mode/<session-id>.json`, and a hook appends a short reminder to every new turn, so poteto-mode applies on each one until you run `/pstack-mode off`; `/pstack-mode status` reports the state. Other sessions in the same workspace are unaffected. `/poteto-mode` on one message attaches the skill to that message only, and it fades as the chat moves on.

Next: [Route work through `/poteto-mode`](./02-poteto-mode.md).
