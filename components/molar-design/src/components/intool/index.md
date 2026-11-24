# 工具内组件

标注工作台使用 `InToolLayout`；工具配置编辑器仍使用 `ToolHeader` 和 `DefaultToolbar`。两者不是同一套工具栏。

| 组件 | 规范与交互 |
| --- | --- |
| `InToolLayout` | 传 `header` 配置、画布 `children`，以及可选 `footer`、`sidePanel` 内容。自动组装 40px 顶栏、36px 左栏、自适应画布和可折叠右栏。父容器提供高度。不要在 `sidePanel` 再套一层 `SidePanel`。 |
| `InToolHeader`、`InToolToolbar` | 顶部与左侧沿用 Figma 同一组六项，`restart` 与同组图标均为 16px，按钮为 24px；`onAction` 接收相同的键。任务菜单、模式、返回和业务按钮由宿主接入。Header 的 Switcher 只展示当前场景的两个选项，不因接入审核输入框而添加第三项。 |
| `CollapsibleToolSidePanel` | 复用 `SidePanel kind="tool"`。向右轻拖边界收为 36px；左拖窄栏或点击顶部图标恢复。支持方向键及受控 `collapsed` / `onCollapsedChange`，折叠不会卸载内容。 |
| `InToolReviewActions` | 审核顶栏的 `decisionActions` 插槽直接使用此组件：跳过、打回（红叉）、通过（白勾）。图标取自 Figma 审核按钮组 `2617:93482`，不可替换为通用图标或 `ReviewInput` 的判定图标。 |
| `ReviewInput` | 仅在审核模式下点击画布中的具体组件时，从鼠标点击处展开；右侧或下方放不下时向内展开。切换模式和顶栏「打回」都不触发。424×42，红叉判错、蓝勾判对。两个 32px Large Icon Fill Button 的默认底色沿用该按钮的 Hover 容器；鼠标悬停时，仅在当前按钮的底色上再叠一层 `#646B78`（20% 不透明度），不改变图标；移出即恢复，禁用时不叠加。`onJudge({ verdict, reason })` 提交当前组件的判定，Esc 调用 `onDismiss`，不提交。六点把手只移动浮层，不调宽。 |

播放器的重播是独立的 8px `arrow-circle-reset`，不是工具栏 16px 的 `Linear / Arrows / Restart`。两者的触控区域均为 24px。

本地审核入口：运行 `npm run dev`，打开 `/in-tool.html`，在「审核」模式点击画布上的具体组件。进入模式不会自动弹窗，点击容器标题、媒体控件也不会打开。示例按当前帧和组件暂存判定；`onJudge` 不定义侧栏记录的样式，不用 `SidePanelNodeItem` 代替审核记录。
