# pstack on ZCode

This file maps pstack's Cursor vocabulary onto ZCode. Read it once per session. It overrides any Cursor term in a skill, playbook, or the upstream guide. `<pstack-root>` means the installed plugin's root directory, the absolute path the skill loader prints next to each bundled skill. If a Cursor field has no row, drop it and say so. Never pass a field or value the tool schema rejects.

## Skills

pstack ships 60 directory skills under `skills/<name>/SKILL.md`. ZCode discovers them through this plugin's `skills` manifest field.

- Type `/poteto-mode`, `/how`, `/why`, or any other pstack name in direct user input, or pick it from the composer's skill picker. ZCode injects that skill's full body into the turn.
- The model can also run a bundled skill by reading `<pstack-root>/skills/<name>/SKILL.md`, where `<pstack-root>` is the absolute base directory printed in the loaded skill.
- Skill bodies keep upstream's relative references such as `../arena/SKILL.md`. They resolve from the skill's own base directory.

## Tools

| Cursor | ZCode |
| --- | --- |
| `Task` tool or `Task` subagent | `Agent` |
| `AskQuestion` | `AskUserQuestion` |
| `Shell` | `Bash` |
| `Read`, `Write`, `Edit` | `Read`, `Write`, `Edit` (same names) |
| `Grep`, `Glob` | `Bash` with `rg` and `fd`. For a broad fan-out search, spawn an `Explore` agent instead. |
| Open a todolist, or copy steps into it | `TodoWrite` |
| `WebFetch` | `WebFetch` |
| `WebSearch` | `WebSearch` |
| `Skill` tool for a pstack skill | `Skill`. When the catalog refuses a pstack skill, `Read` `<pstack-root>/skills/<name>/SKILL.md` and follow it. |
| Plan Mode | `EnterPlanMode` / `ExitPlanMode` |
| `/loop` | No direct equivalent. Use the Autonomous run playbook, or a scheduled automation (`CronCreate`) when the user asks for a recurring loop. |
| `/create-skill` | The `authoring-a-skill` playbook under `skills/poteto-mode/playbooks/` |

## Subagents

ZCode's `Agent` tool takes `description`, `prompt`, and `subagent_type`. There is no `model`, `readonly`, `run_in_background`, `environment`, `cloud_base_branch`, `resume`, or `file_attachments` field.

| Cursor field or phrase | ZCode |
| --- | --- |
| `subagent_type: "poteto-agent"` | `subagent_type: "poteto-agent"`. This plugin ships the definition in `agents/poteto-agent.md`. |
| `subagent_type: "comment-sicko"` | `subagent_type: "comment-sicko"`. This plugin ships the definition in `agents/comment-sicko.md`. |
| `subagent_type: "generalPurpose"` | `subagent_type: "general-purpose"`. |
| `readonly: true` | `subagent_type: "Explore"`, the read-only search agent. Say in the prompt that the brief is read-only, then check `git status` afterward. |
| `readonly: false` | `subagent_type: "general-purpose"` or `"poteto-agent"`. |
| `run_in_background: true` | Omit. Every ZCode subagent runs in the background; its completion notice arrives as a new turn. |
| `environment: "cloud"` | No cloud agents. Run `git worktree add <path> <ref>` with `Bash`, tell the child in its prompt to work inside `<path>` with absolute paths, and remove the worktree at the end. |
| `environment: "local"` | Omit; children share the caller's workspace. |
| `cloud_base_branch` | Tell the child to fetch and check out that branch inside its worktree. |
| `resume` | `SendMessage` to the child's `agent_<id>`, only while it is active. A finished child is spawned fresh. |
| `file_attachments` | List the paths in the prompt. |

Start independent delegations together in one assistant message, one `Agent` call each, so they run concurrently. Do not poll for results: end the turn and let a completion notice start the next one.

## Models and role routes

Cursor model slugs (`claude-*`, `gemini-*`, `gpt-*`, `grok-*`, `cursor-*`) do not exist on ZCode. A delegate's model comes from its agent definition, not from the spawn call.

- By default this plugin's agents pin no `model`, so every delegate runs on the session model. Effort routing still helps: keep code and judgment at high effort and exploration at low effort by saying so in the brief.
- To pin a route, copy `agents/poteto-agent.md` (or `comment-sicko.md`) from `<pstack-root>` into `~/.zcode/agents/` for every workspace or `<workspace>/.zcode/agents/` for one project, then set its `model:` and `thoughtLevel:` frontmatter to a route `ListModels` reports. A same-named definition at user or workspace scope shadows the plugin's.
- Panel seats (`arena`, `swarm`, `interrogate`) that upstream spreads across vendors run on the same session model on ZCode. The briefs still differ, so verdicts stay independent, but say that vendor diversity is reduced.
- A route the provider rejects is a reportable error, not something to retry blindly. Report it and continue on the session model.

## Paths

| Cursor | ZCode |
| --- | --- |
| `.cursor/skills/` | `<workspace>/.zcode/skills/` (also `.agents/skills/`) |
| `~/.cursor/skills/` | `~/.zcode/skills/` (also `~/.agents/skills/`) |
| `~/.cursor/rules/pstack-models.mdc` | No rule file. Pin routes in agent definition frontmatter (see above). |
| `.cursor/worktrees/` | Any path you choose; `git worktree` owns it |
| `~/.cursor/projects/<slug>/agent-transcripts/` | The session tools: `ListSessions` to find one by title, `ReadSession` to read its summary or bounded history. |
| `~/.cursor/plugins/` | The installed plugin package, under `~/.zcode/cli/plugins/cache/<marketplace>/<plugin>/<version>/` |

When a step depends on reading a transcript the session tools cannot reach, write `Skipped on ZCode: <step>. <reason>.` and continue from the live state.

## Cursor-only features

When a step needs one of these, write one line, `Skipped on ZCode: <step>. <reason>.`, and go on. Do not stop, ask, or retry. If a later step needs the skipped step's product, such as a URL or key, leave a placeholder and name it.

| Cursor feature | ZCode handling |
| --- | --- |
| Bugbot | No equivalent. Triage ordinary GitHub review threads with `gh`. |
| Cursor Automations, routines, `api2.cursor.sh` webhooks | Skip for pstack. ZCode scheduled automations (`CronCreate`) are a different mechanism and are not set up by pstack. |
| Custom Modes | Use `/pstack-mode on` for per-session sticky mode. |
| Cursor cloud agents | Use a `git worktree` with `Agent`. |
| `cursor-team-kit` (`/deslop`, `control-ui`, `control-cli`) | Use `/unslop`, `/no-comments`, and **show-me-your-work** instead. For web UI control, the `browser-use` plugin covers `control-ui`-style verification when installed. |
| Cursor's built-in babysit or PR tool | Use the Babysit playbook and `gh`. |
| Transcripts | Use the session tools recipe above, or skip the step. |

## Sticky mode

`/pstack-mode on` makes poteto-mode apply to every new turn in the session. The command writes the state to `<workspace>/.zcode/pstack-mode/<session-id>.json`; a plugin `UserPromptSubmit` hook reads that session's file and, while it says on, appends one short reminder that points at the poteto-mode skill file. The full skill is not re-injected, so the mode costs one small message per turn. The state is keyed by session id, so the mode does not leak into other sessions in the same workspace. A session file stays until `/pstack-mode off` deletes it.

- `/pstack-mode on` turns it on.
- `/pstack-mode off` turns it off.
- `/pstack-mode status` reports the current state.

`/poteto-mode` on one message still works exactly as before.
