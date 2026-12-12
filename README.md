# pstack for ZCode

> "if you want to go fast, go deep first. pstack helps you write less, but higher quality code."

**[pstack](https://github.com/cursor/plugins/tree/main/pstack) is poteto's engineering methodology for coding agents.** This repository ports it to **[ZCode](https://z.ai)** as the plugin `@tanyun/pstack-zcode` (plugin name `pstack-zcode`). All of the skills, playbooks, principles, agents, and prose are poteto's work. The port changes only what is tied to Cursor, so the same workflows run in ZCode.

[中文文档](README.zh.md)

## Credit

pstack is created and maintained by **Lauren Tan ([poteto](https://x.com/poteto))** and published in [`cursor/plugins`](https://github.com/cursor/plugins) under the MIT License.

- Upstream: <https://github.com/cursor/plugins/tree/main/pstack>
- Upstream version: **0.15.51** · commit [`c6a1d76`](https://github.com/cursor/plugins/commit/c6a1d764ee9eb0308ee099e17c04e566c76128b9)
- This is an independent port, not an official Cursor, Z.ai, or ZCode project. See [NOTICE.md](NOTICE.md) for attribution and the list of changes.

If pstack helps you, star and support the [original project](https://github.com/cursor/plugins/tree/main/pstack).

## What you get

- **`/poteto-mode`** with **23 playbooks**: investigation, bug fix, perf, hillclimb, runtime and trace forensics, feature, refactoring, prototype, visual parity, authoring a skill, eval, babysit, shipping, autonomous run, autopilot-full, autopilot-stack, session pickup, pause safely, multi-phase plan, worktree cleanup, and opening a PR.
- **60 skills**: workflow skills such as `/how`, `/why`, `/teach`, `/architect`, `/arena`, `/swarm`, `/interrogate`, `/recall`, `/reflect`, `/tdd`, `/unslop`, `/technical-writing`; 24 `principle-*` skills; verification, formal verification, statechart, and review skills.
- **`/pstack-mode on|off|status`**, a per-session sticky mode that replaces Cursor Custom Modes. The state is a per-session file at `<workspace>/.zcode/pstack-mode/<session-id>.json`; a plugin `UserPromptSubmit` hook appends one short reminder per turn while this session's file says on, so the full skill is not re-injected.
- **Two agent definitions** for delegates: `agents/poteto-agent.md` and `agents/comment-sicko.md`, spawnable as `subagent_type: "poteto-agent"` / `"comment-sicko"`.
- **Bilingual project docs**. The ported skills, playbooks, and the upstream guide stay in English.

## Install

Requirements: ZCode Desktop (or the ZCode CLI) with plugin support.

### From this repository (local marketplace)

1. Clone this repository anywhere, e.g. `~/Code/pstack-zcode`.
2. In ZCode, open **Plugin Marketplace → Add → Add Plugin Marketplace**, paste the repository root (the directory holding `marketplace.json`), and add it.
3. Open **Personal → pstack-zcode → pstack (ZCode port)** and click **Install**.
4. Start a new session so the skill catalog is assembled, then type `/poteto-help`.

### From GitHub

The repository root doubles as a marketplace source, so you can also add `https://github.com/alvingao/pstack-zcode` as a marketplace directly and install from there.

### From npm (after publication)

The `@tanyun/pstack-zcode` package is not published yet; installation is through the marketplace paths above.

## Quick start

```text
/setup-pstack                          review delegate model routing and pin routes if you want them
/poteto-mode fix the flaky test in src/queue.test.ts. repro first, then fix and verify.
/pstack-mode on                        keep poteto-mode on for every turn in this session
/poteto-help                           ask which skill or playbook fits
```

`/poteto-mode` matches the task to one playbook, copies its steps into `TodoWrite`, and runs the other skills as steps need them. A good prompt states the goal and how to tell it is done; it does not list skills.

## How the port maps to ZCode

Read [docs/harness/zcode.md](docs/harness/zcode.md) for the full mapping. The essentials:

| Cursor | ZCode |
| --- | --- |
| `Task` subagent, `subagent_type`, `readonly`, `environment` | `Agent` with `subagent_type`; `Explore` is the read-only type; isolate writers with a `git worktree` |
| `Shell`, `Read`, `Write`, `Edit`, `Grep`, `Glob`, `AskQuestion` | `Bash`, `Read`, `Write`, `Edit`, `Bash` with `rg`/`fd`, `AskUserQuestion` |
| Custom Modes | `/pstack-mode on` |
| Cursor model slugs | delegates inherit the session model; pin routes in agent-definition frontmatter |
| Bugbot, Automations, cloud agents, `cursor-team-kit`, `/loop` | Skipped with one line: `Skipped on ZCode: <step>. <reason>.` |

Skills keep upstream's relative references (`../arena/SKILL.md`) and resolve them from the base directory the skill loader prints. You can invoke any skill by name from the composer's skill picker; the model can also read `<pstack-root>/skills/<name>/SKILL.md` directly.

## Model routing

ZCode's `Agent` tool takes no per-call model. Delegates run on the session model by default, and effort is stated in the brief: code and judgment at high effort, exploration at low.

To pin a route per role, copy `agents/poteto-agent.md` (and `agents/comment-sicko.md`) from the printed plugin root into `~/.zcode/agents/` (every workspace) or `<workspace>/.zcode/agents/` (one project), then set the `model:` and `thoughtLevel:` frontmatter to a route your model catalog reports. A same-named definition at user or workspace scope shadows the plugin's. Panel seats (`arena`, `swarm`, `interrogate`) then repeat that route; say that vendor diversity is reduced. `/setup-pstack` walks through this.

## Commands

| Command | What it does |
| --- | --- |
| `/poteto-mode <task>` | Run one task under a playbook |
| `/pstack-mode on\|off\|status` | Sticky mode for the one session that turned it on |
| `/setup-pstack` | Review model routing and pin agent routes if wanted |
| `/poteto-help` | Route a question to the right skill, playbook, or guide page |
| `/how`, `/why`, `/teach`, `/architect`, `/arena`, `/swarm`, `/interrogate`, `/recall`, `/reflect`, `/tdd`, `/unslop`, ... | The individual skills; see [`skills/`](skills/) |

## Repository layout

```text
.zcode-plugin/plugin.json  ZCode plugin manifest
marketplace.json           marketplace listing (this repo is its own market)
commands/pstack-mode.md    /pstack-mode on|off|status command
hooks/                     UserPromptSubmit sticky-mode reminder
skills/                    60 ported skills (English)
agents/                    poteto-agent and comment-sicko agent definitions (English)
docs/guide/                upstream guide (English) + ZCode preface per page
docs/harness/zcode.md      Cursor-to-ZCode mapping
automations/benny/         upstream Cursor Automations example (reference only)
scripts/                   check-skills.js and check-adaptation.js
```

## Development

```bash
node scripts/check-skills.js       # every SKILL.md parses and has a valid name
node scripts/check-adaptation.js   # no Cursor-only vocabulary outside the allowlist
```

The upstream pstack history is preserved. [UPSTREAM.md](UPSTREAM.md) lists the hand-adapted files and how to sync a newer upstream release. The Cursor plugin manifests (`plugin.json`, `.cursor-plugin/`) are kept for traceability and are not published to npm.

## License

MIT. Original Copyright (c) 2026 Lauren Tan; port modifications Copyright (c) 2026 pstack-zcode contributors. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
