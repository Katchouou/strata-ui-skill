# React Frontend Output Contract

本文件约束使用 Molar React 组件库时的前端代码交付结构。它只约束代码组织，不改变页面契约、组件选择、视觉结果或交互语义。

## 核心原则

- 页面先按用户需求和组件契约完成，再做一次独立的交付整理；不要在整理阶段重新选组件、改 props、改状态、改文案、改布局数值或重写组件样式。
- 整理的目标是让职责清楚、项目可构建、未来可扩展，不是为了增加文件数量。简单页面保持简单；只有存在真实复用、可独立测试或职责明显过重时才拆分。
- 如果整理会改变页面渲染结果、交互行为或组件状态，停止整理并保留原实现；这类问题属于页面实现问题，不属于代码格式整理。

## 适用条件

以下任一条件成立时，必须遵守本契约：

- 页面代码使用 React / TypeScript / TSX。
- 页面从 `@molar/design-system` 引入组件。
- 用户要求可继续扩展为多页面的正式前端代码。

如果任务只要求独立 HTML 原型，则继续使用 HTML 模板，不强行改成 React。

## 正式应用边界

React / TSX 交付必须是可以独立安装、构建和继续扩展的应用项目。交付目录本身就是应用根目录，不要把应用再嵌套在 `app/`、`web/` 或其他工作区子目录中。推荐的应用根目录如下：

```text
<generated-app>/
├── package.json                 # 应用依赖和 scripts
├── package-lock.json            # 或 pnpm-lock.yaml / yarn.lock / bun.lockb
├── index.html                   # 唯一的 Vite HTML 入口
├── vite.config.ts               # 使用 Vite 时保留构建配置
├── tsconfig.json
├── vendor/                      # 只有离线交付本地组件包时才创建
│   └── molar-design-system-*.tgz
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── pages/
│   └── shared/                  # 只有确实跨页面复用时才创建
└── public/                      # 只有页面需要静态资源时才创建
```

应用根目录的 `package.json` 必须声明实际使用的 `react`、`react-dom`、`vite` 和 TypeScript 依赖，并提供至少 `dev`、`build`、`typecheck` 脚本。组件依赖必须通过 `@molar/design-system` 的公开入口解析；页面代码可以导入 `@molar/design-system` 与 `@molar/design-system/style.css`，但不得导入 `src`、`dist`、`styles/index.css` 等内部路径，也不得通过 alias 指向 `components/molar-design/src`。

如果暂时没有可安装的 npm / Git 组件版本，可以把本次实际使用的 `.tgz` 放在应用内的 `vendor/`，并让 `package.json` 使用 `file:vendor/...tgz`。任何 `file:../...` 或指向应用根目录外的本地依赖都不属于可独立交付的项目。不要把组件源码、组件库的 `node_modules` 或组件库构建目录复制进应用。

测试包是输入上下文，不是生成应用的一部分。不得把测试包的 `skill/`、`kit/`、`playground/`、`reference/`、`evaluations/`、`references/`、组件源码、`.git/`、`.DS_Store` 或临时截图复制到最终应用；`node_modules/` 和 `dist/` 可以在本地调试时存在，但不进入最终交付压缩包。最终应用只保留运行所需的源码、配置和必要资源。应用根目录保留一个 `index.html` 是正常的，组件示例或验收用 HTML 不属于正式应用。

## 推荐结构

单页也必须保留入口、应用壳和页面实现的职责边界。页面复杂或未来会增加多个页面时，使用下面的结构：

```text
src/
├── main.tsx                         # 启动入口
├── App.tsx                          # 应用壳和页面选择
├── styles/                          # 应用级样式；只有确实需要时才创建
│   └── global.css
├── components/                      # 只有跨页面复用的页面级组件
├── pages/
│   └── <PageName>/
│       ├── <PageName>.tsx           # 页面组合和页面级状态
│       ├── components/              # 只属于当前页面的可复用子区域
│       ├── data.ts                   # 只有确实需要独立维护时才创建
│       ├── types.ts                  # 只有跨文件类型需要时才创建
│       └── page.css                 # 页面外部布局
└── shared/                          # 只有跨页面复用的 hooks / types / utils 才创建
```

`src/components/` 和 `src/shared/` 都不是必选目录。页面只有一个组件文件时，不要为了形式创建空目录或空文件。已有项目如果使用小写 `app.tsx`，可以保留既有命名；职责边界不能改变。

## 文件职责

### `main.tsx`

只负责导入启动 API、导入 `App`、导入一次 Molar 全局样式，并创建 root 挂载 `App`。不得放入页面 JSX、业务数据、页面状态、组件配置、事件处理或业务判断。

### `App.tsx`

只负责应用级壳、页面注册或简单页面选择，以及必须位于应用根部的 Provider / Toast 容器。不得堆放某一个页面的完整 JSX、演示数据、页面专属状态或组件内部样式。

### `pages/<PageName>/<PageName>.tsx`

负责页面区域组合、页面级状态和页面契约声明的交互，将真实 props、受控值和事件传给 Molar 组件。不得复制 Molar 组件实现，不得用普通 HTML 替代已存在的组合组件，不得把截图中的一次性 hover / selected / disabled 状态写成默认状态。

### `page.css`

只负责页面区域之间的父子关系、网格、Flex、间距、响应式布局、页面级定位、滚动归属和外部容器尺寸。不得包含 `html`、`body`、`#root` 等应用级选择器，不得通过 `.m-*` 后代选择器改写组件内部样式，不得复制组件结构，不得用 `!important`、未记录的状态 class 或绝对定位伪造组件状态。

### `src/styles/global.css`

只放应用级基础规则，例如 `html`、`body`、`#root` 的尺寸、页面背景和确实跨页面共享的基础样式。它由 `main.tsx` 或应用根部统一引入；页面级规则仍放在对应页面目录的 `page.css`。如果页面不需要应用级额外规则，不要为了形式创建这个文件。

### `data.ts`、`types.ts`、`model.ts`

只有页面确实需要时才创建。`data.ts` 只放演示数据或数据映射，`types.ts` 只放跨文件类型，`model.ts` 或 `use<PageName>.ts` 只放可复用的页面状态逻辑。页面局部的复杂区域可以放在 `pages/<PageName>/components/`，真正跨页面复用的页面级组件才放在 `src/components/`；简单页面不要为了形式拆出多个空文件，复杂页面不要把所有内容继续堆回 `App.tsx`。

### 生成应用的清理边界

交付整理时删除只服务于生成、调试或截图验收的运行时代码和文件，包括 `legacy`、`debug`、`screenshot`、`qa`、`fixture` 分支，临时 preview HTML、截图、日志和一次性脚本。若 `design-contract.md` 对后续维护有价值，可以作为非运行文档保留，但不得被应用入口导入。不得把 Skill、组件源码快照、playground、验收脚本或组件库副本复制进应用；本地调试产生的 `node_modules`、`dist` 和预览图也不进入最终交付压缩包。

## 组件库边界

- 组件样式、内部状态和组合结构由 `components/molar-design/COMPONENT_USAGE.md`、对应组件 `index.md`、源码和 canonical demo 决定。
- 页面代码只负责传递公开 API 和页面级布局。
- 页面级 CSS 不得覆盖组件内部规则。
- 不得把组件源码复制到页面目录。
- 不得用空回调、永远不变的回调或只为通过类型检查的回调伪装交互。

## 生成顺序

1. 按页面生成协议和组件契约确定页面事实、区域映射和状态归属。
2. 从 Molar 组合组件组装视觉页面，不在此阶段做代码整理或无关重构。
3. 页面实现完成后，先按本契约把启动逻辑、应用壳、页面实现和页面 CSS 归位，并清理测试运行时残留；这一步只处理静态交付结构，不重新选组件、改 props、改状态、改文案或重写组件内部样式。
4. 在启动浏览器前运行结构检查、类型检查和构建；修复静态结构错误不得改变已确认的视觉或交互语义。静态校验失败时不启动浏览器。
5. 静态校验通过后，针对最终交付目录执行一次基础组件、状态、Layout 和最小运行检查；深度视觉验收仍按用户要求触发。

代码整理是交付前的结构归位，不是重新设计页面，也不是为了拆文件而拆文件。
