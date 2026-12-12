# pstack 的 ZCode 移植版

> "if you want to go fast, go deep first. pstack helps you write less, but higher quality code."

**[pstack](https://github.com/cursor/plugins/tree/main/pstack) 是 poteto 的工程方法论。** 本仓库将它移植到 **[ZCode](https://z.ai)**，插件包名为 `@tanyun/pstack-zcode`（插件名 `pstack-zcode`）。全部技能、playbook、原则、agent 与文案均出自 poteto 之手；移植只改动与 Cursor 绑定的部分，让同一套工作流运行在 ZCode 上。

[English README](README.md)

## 致谢

pstack 由 **Lauren Tan（[poteto](https://x.com/poteto)）** 创建并维护，以 MIT 协议发布在 [`cursor/plugins`](https://github.com/cursor/plugins)。

- 上游项目：<https://github.com/cursor/plugins/tree/main/pstack>
- 移植所基于的上游版本：**0.15.51** · 提交 [`c6a1d76`](https://github.com/cursor/plugins/commit/c6a1d764ee9eb0308ee099e17c04e566c76128b9)
- 这是一个独立移植，并非 Cursor、Z.ai 或 ZCode 官方项目。署名与变更清单见 [NOTICE.md](NOTICE.md)。

如果 pstack 对你有帮助，请去 [原项目](https://github.com/cursor/plugins/tree/main/pstack) 点个 star。

## 你会得到什么

- **`/poteto-mode`** 附带 **23 个 playbook**：调查、修 bug、性能、hillclimb、运行时与调用链取证、功能开发、重构、原型、视觉一致性、编写技能、eval、babysit、shipping、autonomous run、autopilot-full、autopilot-stack、session pickup、pause safely、multi-phase plan、worktree 清理、开 PR。
- **60 个技能**：如 `/how`、`/why`、`/teach`、`/architect`、`/arena`、`/swarm`、`/interrogate`、`/recall`、`/reflect`、`/tdd`、`/unslop`、`/technical-writing`；24 个 `principle-*` 原则技能；验证、形式化验证、状态图与评审类技能。
- **`/pstack-mode on|off|status`**：替代 Cursor Custom Modes 的会话级粘滞模式。状态按会话保存在 `<workspace>/.zcode/pstack-mode/<session-id>.json`；插件的 `UserPromptSubmit` 钩子在本会话文件为 on 时每轮只追加一条简短提醒，不会重复注入完整技能。
- **两个代理定义**：`agents/poteto-agent.md` 与 `agents/comment-sicko.md`，以 `subagent_type: "poteto-agent"` / `"comment-sicko"` 调用。
- **项目文档双语**。移植后的技能、playbook 与上游指南保持英文。

## 安装

要求：支持插件的 ZCode Desktop（或 ZCode CLI）。

### 从本仓库安装（本地市场）

1. 把本仓库克隆到任意位置，例如 `~/Code/pstack-zcode`。
2. 在 ZCode 中打开 **插件市场 → 添加 → 添加插件市场**，粘贴仓库根目录（包含 `marketplace.json` 的目录）并添加。
3. 打开 **个人 → pstack-zcode → pstack（ZCode 移植版）**，点击 **安装**。
4. 新建一个会话让技能目录装配完成，然后输入 `/poteto-help`。

### 从 GitHub 安装

仓库根目录本身就是市场源，也可以直接把 `https://github.com/alvingao/pstack-zcode` 添加为插件市场再安装。

### 从 npm 安装（发布后）

`@tanyun/pstack-zcode` 尚未发布到 npm，目前通过上述市场途径安装。

## 快速开始

```text
/setup-pstack                          检查委派模型路由，需要的话固定路由
/poteto-mode fix the flaky test in src/queue.test.ts. repro first, then fix and verify.
/pstack-mode on                        本会话每一轮都保持 poteto-mode
/poteto-help                           问哪个技能或 playbook 合适
```

`/poteto-mode` 会把任务匹配到一个 playbook，把步骤拷进 `TodoWrite`，并在需要时调用其他技能。好的提示词写清目标和完成标准，而不是罗列技能。

## 移植如何映射到 ZCode

完整映射见 [docs/harness/zcode.md](docs/harness/zcode.md)。要点：

| Cursor | ZCode |
| --- | --- |
| `Task` 子代理、`subagent_type`、`readonly`、`environment` | `Agent` + `subagent_type`；`Explore` 为只读类型；写隔离用 `git worktree` |
| `Shell`、`Read`、`Write`、`Edit`、`Grep`、`Glob`、`AskQuestion` | `Bash`、`Read`、`Write`、`Edit`、`Bash` 配 `rg`/`fd`、`AskUserQuestion` |
| Custom Modes | `/pstack-mode on` |
| Cursor 模型 slug | 委派默认继承会话模型；在 agent 定义 frontmatter 里固定路由 |
| Bugbot、Automations、云端 agent、`cursor-team-kit`、`/loop` | 跳过并输出一行：`Skipped on ZCode: <step>. <reason>.` |

技能保留上游的相对引用（`../arena/SKILL.md`），从技能加载器打印的基准目录解析。可以在输入框技能选择器里按名调用任何技能；模型也可以直接读 `<pstack-root>/skills/<name>/SKILL.md`。

## 模型路由

ZCode 的 `Agent` 工具不接受按调用传模型。委派默认运行在会话模型上，努力程度写进任务简报：代码与判断用高投入，探索用低投入。

要按角色固定路由，把 `agents/poteto-agent.md`（以及 `agents/comment-sicko.md`）从插件根目录拷贝到 `~/.zcode/agents/`（所有工作区）或 `<workspace>/.zcode/agents/`（单个项目），并把 `model:`、`thoughtLevel:` frontmatter 设为模型目录里报告的路由。用户或工作区作用域的同名定义会覆盖插件自带定义。面板席位（`arena`、`swarm`、`interrogate`）会重复该路由，需说明厂商多样性降低。`/setup-pstack` 会带你走一遍。

## 命令

| 命令 | 作用 |
| --- | --- |
| `/poteto-mode <task>` | 按 playbook 跑一个任务 |
| `/pstack-mode on\|off\|status` | 会话粘滞模式，只对开启它的那个会话生效 |
| `/setup-pstack` | 检查模型路由，需要时固定 agent 路由 |
| `/poteto-help` | 把问题路由到合适的技能、playbook 或指南页 |
| `/how`、`/why`、`/teach`、`/architect`、`/arena`、`/swarm`、`/interrogate`、`/recall`、`/reflect`、`/tdd`、`/unslop`、… | 各个技能；见 [`skills/`](skills/) |

## 仓库结构

```text
.zcode-plugin/plugin.json  ZCode 插件清单
marketplace.json           市场清单（本仓库自身即市场）
commands/pstack-mode.md    /pstack-mode on|off|status 命令
hooks/                     UserPromptSubmit 粘滞模式提醒
skills/                    60 个移植技能（英文）
agents/                    poteto-agent 与 comment-sicko 代理定义（英文）
docs/guide/                上游指南（英文）+ 每页的 ZCode 前言
docs/harness/zcode.md      Cursor 到 ZCode 的映射
automations/benny/         上游 Cursor Automations 示例（仅供参考）
scripts/                   check-skills.js 与 check-adaptation.js
```

## 开发

```bash
node scripts/check-skills.js       # 每个 SKILL.md 可解析且名称合法
node scripts/check-adaptation.js   # 白名单之外没有 Cursor 专有词汇
```

上游 pstack 的提交历史完整保留。[UPSTREAM.md](UPSTREAM.md) 列出了手工适配的文件以及同步更新上游版本的方法。Cursor 插件清单（`plugin.json`、`.cursor-plugin/`）仅为可追溯性保留，不会发布到 npm。

## 许可

MIT。原版权 Copyright (c) 2026 Lauren Tan；移植修改部分 Copyright (c) 2026 pstack-zcode contributors。见 [LICENSE](LICENSE) 与 [NOTICE.md](NOTICE.md)。
