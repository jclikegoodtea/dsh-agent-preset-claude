# dsh-agent-preset-claude

> 版本 0.2.2 ｜ 面向 DeepSeek Harness 0.3.0-rc.1 ｜ MIT ｜ 源码：<https://github.com/jclikegoodtea/dsh-agent-preset-claude>

给 DeepSeek Harness 增加**两个**「Claude 行为版」Agent 预设，装一个包、出两个，各自独立出现在下拉里：

| 预设 | preset id | 执行根 | 差别 |
|---|---|---|---|
| **Claude-Std-lite** | `claude-std-lite` | 宿主默认（native） | 与 standard 相同，工具按原生方式逐个暴露 |
| **Claude-PTC-lite** | `claude-ptc-lite` | `tool-registry-ptc` | 模型只直接看到 `run_code`，其余工具在程序里调用 |

选中任一个，模型都按 Claude Code 的作业方式来——先调研再动手、整件任务做完再停、不自造阻塞、验证按任务分量控制——而 DSH 的工具描述、压缩策略、Plan Mode 全部保持官方原样。两个预设的子插件列表逐字相同，唯一差异就是 PTC 那条执行根，和官方 `ptc` 预设相对 `standard` 的差别是同一种做法；提示词也只有一份（`prompt-text.js`），两个预设共用。

它是 `dsh-agent-preset-codex`（Codex 行为版，同样一包两预设）的对称版本：两个包的工具清单逐条相同，唯一差别就是人设段里那段行为提示词。拿这两个包做 A/B，差多少可以直接归给提示词。

## 它改了什么

只改一处：系统提示里的**人设段**。

| 系统提示的段 | 两个预设都一致 |
|---|---|
| `deployment:persona-prefix`（部署人设） | 换成按 Claude Code 行为规范重写的行为提示词，约 18 KB（101 行） |
| `harness:identity`（"You are an AI agent powered by …"） | 不动 |
| 工具描述 | 不动 |
| 压缩策略 | 不动 |
| Plan Mode | 不动 |

PTC 版多做的事只有一件：把执行根换成 `tool-registry-ptc`，工具清单本身不变——模型看到的是 `run_code`，其余工具在程序里调。

**工作产出语言**：`# Communicating with the user` 段开头规定，汇报、说明、结论、计划用精炼、准确、可读的中文，不长篇大论、不循环论证；代码、命令、路径、标识符与引用原文保持原样；用户或项目要求其它语言时跟随。这一句只管工作内容怎么写，不规定说话风格。

**与人设的关系**：本预设占用系统提示里的 `deployment:persona-prefix`（部署人设那一格）。如果你在这一格里放了自定义的 AI 人设——自己的插件也好、改配置也好——会和这段行为提示词冲突：同一个位置只能有一段文字，装上本预设后由行为提示词接管，原来的人设被顶掉。想让人设和行为提示词并存，把人设放到另一个 `name` 的提示词段里。

## 0.2.2：浏览器工作优先使用 CUA

针对受限权限（非 full-access）会话中模型偶尔改走 Edge 无头模式、在沙箱里碰壁的问题，在 `# Browser work` 加入一条选型规则：需要打开或操作网页时，直接使用本会话可用的 computer-use 工具（`cua_run_code`，或在提供 `cua` 时用它）；只有 CUA 不可用，或某条 CUA 路线失败且无法恢复时，才改用其他获准办法；用户拒绝的权限不得绕过。

规则不枚举其他浏览器方式，也不重复宿主的“后台优先、少打扰”指引——CUA 手册已要求从最不打扰的 Level 4 开始。本版只新增这段行为提示词并同步校验断言，未改工具清单或执行机制；这一版尚未实测。

## 提示词的来源

正文以 Claude Code 2.1.334 的系统提示为底（本机 CLI 里取出的 2.1.334 / 2.1.325 / 2.1.331 三份请求体互校），把变量解析成字面量，删掉 DSH 没有的能力（hooks、输出样式、记忆、artifacts、Chrome、协调器、自治循环），再按 DSH 的工具集把工具相关的说法改写到本预设保留的官方工具描述上。

逐段比对的结果：正文 18,042 字符里，8,925 字符（约占 49.5%）与 Claude Code 2.1.334 的系统提示逐字相同。不逐字的部分是：

- 开头两句：对外身份句，以及安全测试与 URL 两句的改写；
- `# DeepSeek Harness environment`：为 DSH 写的一段（并行读取、后台任务、工作区规则、审批范围）；
- `# Communicating with the user` 首段：工作产出语言规定（2026-12-14 加）；`Lead with the outcome` 改成「第一句带内容的话」给出结论，好让人设开头排在它前面（2026-12-14 改）；
- `# Finishing work` 末段：验证深度按任务分量控制（2026-12-02 加）；
- `# Browser work`：为 DSH 写的浏览器/CUA 选型规则（2026-12-18 加）；
- `# Code style`、`# Executing actions with care`、`# Corrections`：压缩改写。

宿主段本来就不归预设所有，这里也不复制它们：工具用法、Git 规程、不可信输入、样式这几段由 DSH 宿主自己的提示词提供，删掉副本不改变它们在会话里的存在。

## 工具集

工具清单是 DSH 0.3.0 `standard` 预设的拷贝（22 个顶层插件），与 Codex 行为版逐条相同，去掉三组：

- `schedule_*`（定时任务）
- `workflow`（工作流引擎）
- `subagent_fork`（分叉子代理）

另外不带 `tool-plugin-market`（官方预设里本来就是 `disabled: true`，不贡献任何工具）。其余与 standard 一致，包括 `plan-mode`、压缩、`subagent`、`tool-document`、`tool-cordis` 与 Web 工具。

## 安装

```powershell
dsh plugin --profile desktop add dsh-agent-preset-claude
```

也可以在 Web 端「插件」页里安装包名。**新包首次加载需要重启 DSH。**

还没上 npm 时，用本地目录或成品区的 tgz 装：`dsh plugin --profile desktop add <本目录>` 或 `dsh plugin --profile desktop add dist\dsh-agent-preset-claude-0.2.0.tgz`。

装完在「插件」页能看到标题「Claude 行为预设（两个）」、说明与图标；Agent 预设下拉里则多出 **Claude-Std-lite** 与 **Claude-PTC-lite** 两项。

## 使用

1. 打开**空白会话**（已发过话的会话不能换预设，会报 `agent-preset/locked`）。
2. 设置 → Agent 预设 → 选「Claude-Std-lite」或「Claude-PTC-lite」。

想让它成为新会话的默认值，把 `agent-preset-registry` 的 `selectedDefault` 改成对应 id：

```yaml
- id: agent-preset-registry
  name: '@deepseek-ai/dsh-agent-preset-registry'
  config:
    default: standard
    selectedDefault: claude-std-lite
```

## 兼容性

- `engines.dsh`: `>=0.3.0-rc.1 <0.4.0-0`，即 0.3.0 的 rc 线与后续 0.3.x。
- 0.1.x 是单预设（`claude-behavior`）的旧版：工具清单同样按 DSH 0.3.0 抄写，差别只在「一个预设、没有 PTC 档」；它也从未上 npm，只在成品区留了 tgz。0.2.0 起按一包两预设重排。
- 旧 id `claude-behavior` 在 0.2.0 移除。会话若记录的是它，请在该会话换预设或新建会话。
- 预设的 `config.plugins` 在 DSH 里是**整体替换**语义，所以清单必须自带全套。清单按 DSH 0.3.0 抄写：DSH 升级后若新增了工具，本预设**不会**自动获得，需要更新 `presets/*.patch.yml` 的清单，或先切回 standard。
- 面向 desktop / web profile。headless profile 没有文档服务时，`tool-document` 可能挂载失败；纯终端用途请改用 standard。

## 零依赖

- `dependencies` 为空，无安装脚本，无编译步骤。运行时只用宿主自带的 `@deepseek-ai/*` 包。
- 提示词内嵌在 `prompt-text.js` 里：不需要 Claude Code 客户端、`claude` 可执行文件或任何外部文件。
- 不含本机绝对路径。预设补丁里的 `!!js` 表达式只有四类：平台判断（`tool-bash` / `tool-pwsh` 二选一）、技能目录定位、插件管理器的可用性判断；都在宿主进程里求值。

## 自带校验

```powershell
node verify.mjs
```

检查模块导出、人设段注册、提示词正文关键条款、两份补丁的 id/order 与「除 PTC 执行根外逐字一致」、`files` 清单完整性，以及补丁里有没有本机路径或私有包名残留。

再验证一次 DSH 侧的装配（不改动任何现有 profile）：

```powershell
$env:DSH_HOME = '<一个临时目录>'
dsh --profile probe --from-default-profile web --patch '<本包>\presets\claude-std-lite.patch.yml' --dump-config
```

输出里应出现 `id: claude-std-lite` 这一行及其子项；换成 `claude-ptc-lite.patch.yml` 则应看到 `id: claude-ptc-lite` 与 `tool-registry-ptc`。

## 已知限制

- 正文约 18 KB（101 行），是 persona 段里偏长的一档，每个请求都要付这笔固定成本。
- 本包只提供**行为层**。工具描述保持官方，工具本身的指导仍以宿主为准；这是刻意的取舍，见上文「它改了什么」。
- 只在 Windows 上实测；macOS / Linux 未测。
- 本版还没有实测数据。
- 预设本身不含任何业务逻辑，别指望它替你决定什么时候用哪个预设。

## 出处与许可

行为正文中有 8,925 字符（约占 49.5%）与 Claude Code 2.1.334 的系统提示逐字相同，其余按 DSH 语义改写或新增；Claude Code 独有的能力（hooks、输出样式、记忆、artifacts、Chrome、协调器、自治循环）与 DSH 不存在的工具已去掉。

Claude Code 的系统提示文本版权归 Anthropic；本包的 MIT 许可覆盖插件代码（`index.js`、`prompt-text.js`、`verify.mjs`、补丁结构），不构成对上游文本的再授权。对外发布前请确认这一点，或把逐字部分改写掉。工具机制仍由 DSH 各工具插件各自贡献。

与 Anthropic、Claude 无隶属关系；包名里的 Claude 只说明它模仿的是哪一种作业风格。

MIT。见 `LICENSE`。

## 卸载

```powershell
dsh plugin --profile desktop remove dsh-agent-preset-claude
```

或在「插件」页停用。卸载后两个预设行随之消失，其它预设不受影响。

---

## English summary

`dsh-agent-preset-claude` adds two Agent presets to DeepSeek Harness from one package: **Claude-Std-lite** (`claude-std-lite`, host-native execution) and **Claude-PTC-lite** (`claude-ptc-lite`, execution through `tool-registry-ptc`, the way the shipped `ptc` preset differs from `standard`). Both replace the deployment persona section with a behaviour prompt derived from Claude Code 2.1.334 — 8,925 of its 18,042 characters are verbatim upstream text, the rest is rewritten for DSH — and leave the harness identity line in place; DSH tool descriptions, compaction, and plan mode stay untouched. Their child plugin lists are byte-identical apart from the PTC execution root, and they share one prompt file. The tool list mirrors the DSH 0.3.0 `standard` preset without scheduled tasks, workflows, subagent forks, and the plugin-market tool.

Version 0.2.2 adds a Browser work rule for sandboxed sessions: when not in full-access mode and a task needs a browser, use the session's computer-use tools directly; if CUA is unavailable or cannot recover, continue with another permitted approach and never bypass a user denial. It does not enumerate browser alternatives or repeat the host's background-first CUA guidance. This revision has not been benchmarked.

Install with `dsh plugin --profile desktop add dsh-agent-preset-claude`, restart DSH, then pick "Claude-Std-lite" or "Claude-PTC-lite" in Settings → Agent presets from a blank session. No runtime dependencies, no build step, no local paths. Requires DSH `>=0.3.0-rc.1 <0.4.0-0`. The Claude Code system prompt remains Anthropic's copyrighted text; this package's MIT license covers the plugin code only.
