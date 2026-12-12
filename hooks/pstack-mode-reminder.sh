#!/usr/bin/env bash
# Print one JSON additionalContext line while pstack-mode is on, nothing otherwise.
# Hook stdout is parsed as strict JSON, so emit either valid JSON or empty output.
set -eu

workspace="${ZCODE_PROJECT_DIR:-${CLAUDE_PROJECT_DIR:-$PWD}}"
session="${ZCODE_SESSION_ID:-${CLAUDE_SESSION_ID:-}}"
registry="$workspace/.zcode/pstack-mode"
state="$registry/$session.json"

[ -n "$session" ] || exit 0
[ -f "$state" ] || exit 0
mode="$(head -c 4096 "$state" | tr -d '\n' | sed -n 's/.*"mode"[[:space:]]*:[[:space:]]*"\([a-z]*\)".*/\1/p' | head -n 1)"
[ "$mode" = "on" ] || exit 0

printf '{"additionalContext":"pstack-mode is ON for this session. Read %s/skills/poteto-mode/SKILL.md and run this turn under it. Reply length still fits the work: one line when one line is enough."}\n' "$CLAUDE_PLUGIN_ROOT"
