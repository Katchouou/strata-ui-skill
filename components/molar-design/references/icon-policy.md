# 图标一致性规则

Molar 以 Heroicons 为主要图标来源，现有库同时包含其他来源的图标。本规则依据用户的图标约定制定。`src/icons/index.tsx` 目前说明图标从 Figma 导出，不将每个存量导出都推定为 Heroicons。

## 选择顺序

1. 先按动作含义搜索 `src/icons/index.tsx`、组件实现、React 示例和项目中已经交付的页面。已有相同语义时复用现有组件或导出，让同一含义的图标在新旧页面保持一致。
2. 同一语义已有多个图标时，优先延续目标组件和同类页面的现用图标。记录其使用场景和尺寸，避免根据个人外观偏好重复选择或引入新图标。组件内置图标无需在页面重复传入或替换。
3. 确实没有合适的现有图标时，首先选择 Heroicons Outline。使用其原始矢量及 viewBox，并适配当前组件的图标槽位。
4. Heroicons Outline 不涵盖该含义时，可使用其他库中风格相容的图标。核对轮廓样式、视觉重量、线条粗细、圆角端点、留白、方向和尺寸，使用 currentColor 跟随组件状态。
5. 补充图标后记录语义、导出名、来源及使用场景，后续相同含义优先复用。更新标准库按当前任务授权进行，页面只需要调用时复用其已有导出。

## 当前已确认的语义映射

以下是当前组件和示例已有的映射，均从 `@molar/design-system` 导入。尺寸差异沿用组件槽位。

| 语义 / 使用位置 | 当前导出或实现 |
| --- | --- |
| Header设置 | SettingsIcon，经IconButton default使用 |
| Header通知 | BellIcon，经IconButton default使用 |
| 数据条目导航 | NavDataIcon |
| 任务统计导航 | NavStatsIcon |
| 成员配置导航 | NavMembersIcon |
| 工作流导航 | NavWorkflowIcon |
| 导入导出导航 | NavImportIcon |
| 任务设置导航 | NavSettingsIcon |
| 返回任务 | ArrowLeftIcon |
| 配置面板添加团队的文字按钮 | AddIcon |
| 配置面板添加团队的紧凑加号 | PlusSmallIcon |
| 工作流缩放栏适应 / 缩小 / 放大 | WorkflowFitIcon（Figma Scan，2893:55525） / ToolMinusIcon / ToolPlusIcon。ToolFitIcon 是工具内顶栏的图标，不用于工作流适应按钮。 |
| 节点状态与删除 | NodeCard内部按type和onDelete提供 |
| 团队头像与移除 | SidePanelTeam内部提供 |
| 输入清空、菜单勾选、弹窗关闭 | Input、Menu、Dialog内部提供 |

在相同语义和相同槽位中复用同一个导出。组件内已有的尺寸专用图标继续沿用其实现；新增页面不额外另选一套图标。后续若统一某组历史同义图标，需要同步核验调用位置与样式。
