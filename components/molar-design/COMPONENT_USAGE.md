---
name: molar-design
description: 使用 Molar React 组件库还原页面或组装可交互原型。适用于指定 Molar 设计系统的界面、工作流与节点配置任务，按组件文档和真实样例选择实现。
---

# Molar Component Usage Contract

本文件是 Molar React 组件库的调用契约，不是页面生成 Skill。先读 `README.md`，再以 `src/index.ts` 的实际导出、组件 `index.md` 和 `interface.ts` 为调用依据。`reference/` 保存迁移前的 HTML 验收基准，其中的 `HTML-SKILL.md` 与 manifest 属于历史版本。页面生成任务应先从测试包根目录的页面生成 Skill 进入，再按需读取本文件。

## 明确还原依据

业务目标与功能正确性优先。用户的截图、设计文件和明确要求决定目标页面。用户只给业务需求时，优先用本库 React 示例中的页面结构组合，说明影响业务的假设。示例业务内容可以替换，既有导航结构、组件外观和状态需要按目标保留。

## 决策与学习入口

理解目标用户、核心任务、成功结果、业务约束和失败场景，再匹配本地规范。按 [决策与审批流程](references/decision-engine.md) 区分AUTO APPLY、PROPOSE & CONFIRM和BLOCK / ESCALATE，分别评估Design Goal Fulfillment与UX Quality并给出验收条件。已有规则优先，外部研究只在本地不足的新场景按需进行。

表单错误展示遵循已批准的常驻提示关联/仅描边/Tooltip分流，不默认追加下方错误行。涉及表单、错误组合或状态优先级时读取 [Input/Field规则](references/audit/input-state-rules.md)；能力不明确或文档与代码冲突时读取 [覆盖审计](references/audit/coverage.md)，必要时用 `scripts/audit-capabilities.mjs` 重新生成接口证据。规则按CONFIRMED、CODE_ONLY、DOC_ONLY、CONFLICT、UNDEFINED、NOT_APPLICABLE分类，保留证据与风险。

可复用的新规则经用户明确批准后记录到 [决策知识库](references/decisions.json)，Proposal与Rejected不会自动成为规范。使用 `scripts/decision-store.py` 记录版本、审批范围、拒绝原因与撤回。重要更新按 [评估场景](evaluations/cases.md) 执行运行和实际Skill调用回归，不能只检查措辞。

## Common Layout 页面基准

生成页面前先按 [布局分类与继承](references/common-layout/adaptive.md) 判断Direct Match、Adapted Match或New Pattern。Common Layout是基础Reference，允许符合业务目标的适配与新模式。生成适用的后台页面时读取 [Common Layout 布局配方](references/common-layout/layouts.md)，按用户的业务描述选择任务总览、任务内列表、任务设置或工作流。对应的原始Figma截图和机器可读量值保存在同目录，后续会话可直接读取。已测基准为1440×900、页面边距20、Header高52、主区gap12、业务Navigation宽162；各配方还有不同的内边距与区域关系。

先落实适用的页面壳，再选择业务区组件。以下工作流摆放仅约束采用该配方的页面。工作流样例采用业务Navigation、主内容内的NodeFlow，以及right8/top8/bottom8的250宽配置面板。样例中的缩放栏在左下。尺寸按文档测量值实现，避免根据截图展示倍率估算或增加额外节点库、标题和画布外框。

用户无需指定代码、组件名或variant。根据配方、各组件文档和真实状态选择候选。仅追问会改变业务含义、权限、安全或重要流程的信息。样例行数、组织名称和演示状态可以随业务替换。Figma实测值、React当前实现差异与推导出的自适应行为在配方中分别注明，交付时如实披露未对齐项。

## 选择组件

按本次涉及区域读取文档，无需一次加载全部组件。

| 目标区域 | 先查看 |
| --- | --- |
| 一级导航、Logo、设置通知和头像 | `src/components/header/index.md` 与 `playground/demos/NavHeaderDemo.tsx` |
| 左侧业务导航 | `src/components/navigation/index.md` 与 `playground/demos/NavHeaderDemo.tsx` |
| 工作流节点、起止节点、垂直连线 | `src/components/nodecard/index.md` 与 `playground/demos/NodeCardDemo.tsx` |
| 工作流节点配置、团队配置 | `src/components/sidepanel/index.md` 与 `playground/demos/SidePanelDemo.tsx` |
| 工具编辑页标题、布局操作、预览 | `src/components/toolheader/index.md` |
| 工具项工具栏、工具内容排版画布 | `src/components/tool/index.md` |
| 工具内标注或审核工作台（顶栏、可折叠侧栏、点击组件判定） | `src/components/intool/index.md` 与 `playground/demos/InToolReview.tsx` |
| 表单和基础控件 | 对应 `src/components/<组件>/index.md`、`interface.ts` |

对每个主要区域确定候选、选中组件、关键 props 和样例来源。选最接近的组件时，核对用途、结构、变体和交互能力。名称相似仅作为搜索入口。

- 有完整组件时直接调用。检查可选 props 是否控制目标中需要出现的内容。例如 Header 未传 `items` 会隐藏分隔线和导航标签，右侧通过 `extra` 配置。
- 已有组件能组合目标时，复用其布局和部件。新增页面容器用于排列区域，避免重新绘制已有控件的边框、字号和状态。
- 实际缺少的功能可在页面层实现，说明扩展范围和所复用的组件。将新增界面如实标记为页面组合或补充实现，交付时给出来源。
- 控件的点击、变更等回调需要接到页面状态。组件的外观状态和真实业务执行能力分别核实。业务规则未给出时，不把示例字段描述成产品既定规则。

## 图标选择与复用

遵循 [图标一致性规则](references/icon-policy.md)。同一语义先复用库中及已交付页面使用过的图标；确需补充时优先Heroicons Outline，缺少合适图形时再选风格一致的其他库。组件内置图标继续使用组件默认实现。新增语义映射记录在该规则中，供后续页面复用。

## 工作流场景的能力边界

`NodeCard` 展示单个节点，`NodeFlow` 排列垂直流程并插入连接线。节点数据、选择、名称、团队和打回目标由页面状态维护。`SidePanel kind="workflow"` 是节点配置与团队配置的外壳，其内容使用已有表单组件与 SidePanel 部件组合。

节点选择遵循 `playground/demos/NodeCardDemo.tsx` 的受控状态约定。使用可空的选中ID，点击其他节点切换，再点已选节点取消，点击画布空白处清空。清空后保留 `null`，避免用 `nodes[0]` 回退自动重新选中；配置面板随当前选择显示或隐藏，已填写的数据保留。节点按钮操作、配置面板、弹出菜单和画布工具栏不触发背景清空。区分空白点击与拖动平移，拖动结束保留选择；键盘Enter/空格与节点点击使用同一套选择逻辑。

`ToolCanvas` 管理工具内容的列、容器和工具项；`ToolHeader` 的填充、瀑布和高度倍率服务于该场景。工作流画布的平移、整体缩放、节点拖拽、分支与连线编辑是否已有实现，要检查当前接口，避免将工具排版能力直接当作工作流图编辑能力。

用户提出“画布比例”时，结合参考确认是缩放百分比、宽高比还是区域占比。能从上下文判断则继续，并披露所采用的含义。新增画布行为应保持节点组件本身尺寸和外观，另行测试 100% 与适应视图。

## 实现与交付验证

使用库提供的组件、图标和语义颜色 token。库目前的 `src/styles/tokens.css` 主要包含颜色，组件尺寸以组件样式与文档为准。页面级尺寸参考已有示例，必要扩展用独立页面样式，避免通过 `.m-*` 后代选择器统一覆盖组件字号、间距或圆角。

完成后分别核验以下结果。

1. 调用正确。导出存在、props 有效，主要区域都能追溯到组件或明确的页面扩展。
2. 视觉对应。先在1440×900对照选中配方的Figma截图与量值，核对外边距、区域起点、面板位置及100%节点尺寸；再打开相关 React 示例或验收页，核对 Header 的导航和右侧元素、节点尺寸、面板宽度、输入框字号与状态。查看目标页面整体布局。类型检查通过仅证明类型正确。
3. 行为可用。实际操作本次涉及的选择、配置、保存、缩放等路径。包含节点选择时，核验同节点取消、空白清空、重选、配置操作与拖动过程的选择保留。保存重开应恢复所承诺的数据。涉及流程执行时另核实执行逻辑，不能用表单字段存在证明执行规则有效。
4. 输出可用。在预期视口检查布局与可读性，提供真实入口。交付说明实际复用的组件、补充实现、业务假设和未验证部分。

在持续迭代中，针对已复现的问题修订本入口或对应组件文档，再用同一个页面任务回归。组件缺陷、调用遗漏、页面组合偏差和业务缺口需依据代码或可观察结果定位。
