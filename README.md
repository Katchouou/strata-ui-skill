# Molar Library Design Skill

[下载 v10 完整包（ZIP）](https://github.com/Katchouou/molar-library-design-skill/releases/download/v10/molar-library-design-skill-v10.zip) · [查看 v10 发布说明](https://github.com/Katchouou/molar-library-design-skill/releases/tag/v10)

**用 Codex 或 Claude Code：** 在要生成页面的项目文件夹打开终端，运行一次：

```bash
npx --yes github:Katchouou/molar-library-design-skill --target auto
```

在同一个项目里打开新的 AI 会话，发截图说「生成这个页面」，或者直接描述需求。`auto` 配置两个工具的项目级 Skill 入口，共用 `.molar/v10/` 里的完整原包；只用一种工具时可改用 `--target codex` 或 `--target claude`。需要 Node.js 18+、npm、Git 和系统解压工具（macOS/Linux 的 `unzip` 或 Windows 的 `tar.exe`）。命令从 GitHub 安装，不依赖同名 npm 注册包，也不改项目依赖或覆盖已有的同名 Skill。

**只想发 ZIP：** 下载上面的原版 ZIP，把它和需求发给能读文件的模型，使用方式不变。页面有问题时，指出具体位置，让模型「根据包里的组件规范修改」。

这是一个可直接交给其他模型的测试包，用来验证「ToB 页面生成 Skill + Molar 组件库」能否稳定生成规范页面。

## 唯一入口

把本包和本次需求或截图一起交给模型即可。例如：

> 生成这个页面。

模型不需要先读取整个组件库，也不需要把本 README 之外的历史提示词当作执行指令。

## 默认交付模式

本测试包默认交付 **Molar React / TypeScript 正式前端代码**，并遵守 `skill/tob-platform-ui/references/react-output-contract.md`。只有用户明确要求独立 HTML 或 Figma 交付时，才切换到对应模式；不要因为截图看起来像静态页面就自动改用 HTML。

## 包内结构

```text
.
├── README.md
├── manifest.json
├── skill/
│   └── tob-platform-ui/       # 页面生成 Skill 的冻结快照
├── components/
│   └── molar-design/           # 当前本地组件库的源码、文档、playground 和参考资料
├── icons/
│   └── hero-icons/              # 现有组件未覆盖时使用的补充 SVG 图标源
└── test-cases/
    └── workflow-from-screenshot/
        ├── prompt.md
        └── reference.png
```

## 测试顺序

1. 从本次用户给的需求和截图建立页面契约。仅在用户明确点名运行内置工作流测试时，才读取 `test-cases/workflow-from-screenshot/prompt.md` 及同目录的 `reference.png`；它们不是其他页面的输入或规则。
2. 读取 Skill 需要的最小规范文件；使用 Molar React / TSX 时，额外读取 `skill/tob-platform-ui/references/react-output-contract.md`，不要一次性加载整个 `references/`。
3. 在 `components/molar-design/` 中按组件文档、canonical demo、公开 API、源码和样式确认组件及组合方式。优先使用已有组合组件，不用普通 HTML 或页面级 CSS 重建组合组件内部结构。
4. 生成可运行页面，目标视口为 `1440×900`，更宽屏幕自适应；React 输出必须按代码交付契约组织入口、应用壳、页面实现和页面 CSS。页面实现完成后，立即做一次不改变页面结果的静态交付整理：让最终交付目录本身成为应用根目录，按 React 代码交付契约归位入口、应用壳、页面和样式；本地组件包如无可安装版本，放入应用内 `vendor/`，不得使用 `file:../...` 越出项目根目录。清理测试运行时分支与临时产物，组件继续通过 `@molar/design-system` 公开入口调用。不要为了形式拆分简单页面；先运行 `node scripts/validate-react-output.mjs <generated-app>`，再运行项目已有的类型检查和构建。静态整理和校验阶段不启动浏览器，也不执行视觉验收。
5. 静态校验通过后，才对最终交付目录启动一次基础验收：组件是否严格调用、组合组件的 API 和状态是否正确、事件是否真正接到状态变化、布局归属和基本对齐是否正确，并做一次目标视口可见性确认。只记录实际问题，不因为静态整理重复运行整套基础验收。
6. 先交付基础验收结果。如果用户确认需要，再进行完整视觉回归、截图对比和深度交互验收。深度验收仍然不是默认流程。

需要新增图标时，先检查现有组合组件的内置图标和 `components/molar-design/src/icons/`。只有两者都没有合适资源时，才查阅 `icons/hero-icons/manifest.json` 并使用对应 SVG。不要因为图标库存在，就替换已有组件内部已经确定的图标。

## 两个 Skill 的职责边界

- `skill/tob-platform-ui/SKILL.md`：负责从需求或截图生成页面、约束事实来源、选择组件、实现交互和分阶段验收。
- `components/molar-design/COMPONENT_USAGE.md` 与组件级 `index.md`：负责组件本身的 API、变体、状态、布局和交互规则；它是组件调用契约，不是第二个页面生成入口。
- `icons/hero-icons/manifest.json`：只提供补充图标的机械元数据，不覆盖组件内置图标的选择规则。

这两个说明故意没有合并到同一个 `SKILL.md`。页面生成规则和组件实现规则的版本、责任边界和更新频率不同，直接合并会增加模型选错规则的概率。页面生成只从根目录 Skill 进入，需要调用组件时再读取 `COMPONENT_USAGE.md` 和对应组件的 `index.md`。未来发布到 Git 时，推荐保持本测试包的目录结构，或把它作为组件库仓库外层的独立 `generation-kit/` 目录。

## 快照说明

- 测试包 `0.1.9` 基于 `manifest.json` 中的 Git 提交，另含本地的问卷尺寸说明和工具图片可选适配能力，尚未推送 Git。需要新能力时，从本包组件目录构建并 `npm pack`，通过公开入口安装该包，不复用旧版同名依赖。
- 为了保持包体积可控，组件快照不包含 `node_modules/`、`dist/` 和嵌套 `.git/`；安装依赖后可运行组件库自己的 `typecheck`、`build` 或 `dev` 命令。
- 审核工作台使用 `components/molar-design/src/components/intool/index.md` 中的组合组件。运行组件库的 `npm run dev` 后打开 `/in-tool.html`，可查看真实的审核输入框、顶栏及侧栏交互。

## 运行组件库

```bash
cd components/molar-design
npm install
npm run typecheck
npm run build
```

发布前可从包根目录运行 `node scripts/validate-kit.mjs`，检查必需入口和 Hero 图标 manifest 是否完整。该脚本只检查发布包，不参与页面生成。

测试模型生成的页面应放在它自己的工作目录，不要覆盖 `components/molar-design/` 或 `skill/tob-platform-ui/` 快照。
