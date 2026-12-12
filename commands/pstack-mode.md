---
description: Toggle pstack's poteto-mode sticky mode for this session (on, off, or status)
argument-hint: "on|off|status"
---

Handle the pstack sticky mode request. The argument is: $ARGUMENTS

The state is per-session: a registry directory `<workspace>/.zcode/pstack-mode/` holds one file per session named `<session-id>.json` with the content `{"mode": "on"}`. While this session's file says on, the plugin's `UserPromptSubmit` hook appends one short reminder to every new turn, so poteto-mode applies for the rest of this session without re-injecting the full skill. The shell lines below resolve the session id and the workspace folder with the same lookups the hook uses. They work from any folder.

- `on` → run `s="${ZCODE_SESSION_ID:-${CLAUDE_SESSION_ID:?}}" && d="${ZCODE_PROJECT_DIR:-${CLAUDE_PROJECT_DIR:-$PWD}}/.zcode/pstack-mode" && mkdir -p "$d" && printf '{"mode": "on"}\n' > "$d/$s.json"` via Bash, then confirm in one line that every new turn in this session now runs under poteto-mode. A non-zero exit means the command failed. Report the error instead of confirming.
- `off` → run `s="${ZCODE_SESSION_ID:-${CLAUDE_SESSION_ID:?}}" && d="${ZCODE_PROJECT_DIR:-${CLAUDE_PROJECT_DIR:-$PWD}}/.zcode/pstack-mode" && rm -f "$d/$s.json"` via Bash to delete this session's file, then confirm in one line.
- `status` or no argument → run `s="${ZCODE_SESSION_ID:-${CLAUDE_SESSION_ID:?}}" && d="${ZCODE_PROJECT_DIR:-${CLAUDE_PROJECT_DIR:-$PWD}}/.zcode/pstack-mode" && { [ -f "$d/$s.json" ] && cat "$d/$s.json" || echo off; }` via Bash and report the state in one line. An `off` in the output means the mode is off. Say that the mode is per-session and other sessions are unaffected.

Do not load the poteto-mode skill for this command itself; the hook handles the per-turn reminder. `/poteto-mode <task>` still runs one task under the playbook without touching this state.
