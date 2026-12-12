---
description: Toggle pstack's poteto-mode sticky mode for this session (on, off, or status)
argument-hint: "on|off|status"
---

Handle the pstack sticky mode request. The argument is: $ARGUMENTS

The state file is `<workspace>/.zcode/pstack-mode.json` in the current workspace root. While it holds `{"mode": "on"}`, this plugin's `UserPromptSubmit` hook appends one short reminder to every new turn, so poteto-mode applies to the whole session without re-injecting the full skill.

- `on` → create or update the state file to `{"mode": "on"}` (create the `.zcode` directory if needed), then confirm in one line that every new turn in this session now runs under poteto-mode.
- `off` → set the file to `{"mode": "off"}`, or delete it, then confirm in one line.
- `status` or no argument → read the file and report the current state in one line. A missing file means off.

Do not load the poteto-mode skill for this command itself; the hook handles the per-turn reminder. `/poteto-mode <task>` still runs one task under the playbook without touching this state.
