# Notice and attribution

**pstack** is created and maintained by **Lauren Tan (poteto)** and published in the
[`cursor/plugins`](https://github.com/cursor/plugins) repository under the MIT License:

- Upstream project: <https://github.com/cursor/plugins/tree/main/pstack>
- Upstream author: Lauren Tan · <https://x.com/poteto>
- Upstream version this port tracks: **0.15.51**
- Upstream commit: [`c6a1d764ee9eb0308ee099e17c04e566c76128b9`](https://github.com/cursor/plugins/commit/c6a1d764ee9eb0308ee099e17c04e566c76128b9)
- Split pstack history: `pstack/` subtree at `8f59e98e88c938113ce4d31ac5d2455858b73ccc`
- License: MIT, Copyright (c) 2026 Lauren Tan (see [LICENSE](./LICENSE))

All skills, playbooks, principles, agents, the guide, and the prose are poteto's work.
The skills and playbooks remain in English. This repository is an independent port to
ZCode, not an official Cursor, Z.ai, or ZCode project.

## What this port changes

- A ZCode plugin bundle (`.zcode-plugin/plugin.json`, `marketplace.json`, `commands/`,
  `hooks/`) that exposes the bundled skills, agents, and the `/pstack-mode` command.
- Cursor tool, subagent, path, and model vocabulary adapted to ZCode, with the mapping in
  [`docs/harness/zcode.md`](./docs/harness/zcode.md).
- `agents/poteto-agent.md` and `agents/comment-sicko.md` converted to ZCode agent
  definitions. They pin no model, so delegates inherit the session model; copy them into
  `~/.zcode/agents/` or `<workspace>/.zcode/agents/` and add `model:` frontmatter to pin
  a route.
- A per-session `/pstack-mode on|off|status` command that replaces Cursor Custom Modes.
  The state is a per-session file at `<workspace>/.zcode/pstack-mode/<session-id>.json`;
  a plugin `UserPromptSubmit` hook appends one short reminder per turn while this
  session's file says on.
- The original Cursor plugin manifests (`plugin.json`, `.cursor-plugin/plugin.json`) are
  retained for traceability. ZCode ignores them and `npm` does not publish them.
- Bilingual project documentation (English and Chinese). Ported skills stay English.

The adaptation is layered on top of the upstream pstack history, which is preserved in
this repository's Git history so authorship and provenance remain visible.

## License of this port

The port is distributed under the same MIT License. The original copyright notice is
retained in [LICENSE](./LICENSE), and the modifications are additionally:

Copyright (c) 2026 pstack-zcode contributors
