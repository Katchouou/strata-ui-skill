# Common Layout Foundation 与自适应推理

既有layouts.md、measurements.json、截图和react-workflow-regression.json保持为原始参考。Common Layout提供基础结构，覆盖范围不限于当前四类。新增布局分类不改变已批准组件外观或测量数据。

## Classification

Direct Match表示参考模式能合理承载核心任务，复用适用的壳、区域关系与组件。Adapted Match表示任务相似但区域、层级、密度或组件组合需调整，保留适用约束并说明改动。New Pattern表示现有模式无法合理承载核心流程，需要推导新结构。按用户、任务、信息架构、动作顺序、内容类型与区域依赖分类，不按视觉相似程度决定。

例如任务设置可Direct Match；需要侧边实时摘要的编辑表单可Adapted Match；跨对象批量比对、冲突解决与发布复核的工作台可能是New Pattern。示例只帮助分类，具体需求仍需核实。

## Inheritance

| 类别 | 当前证据与适用范围 | 使用方式 |
| --- | --- | --- |
| Global Invariants | README、组件文档和icon-policy确认的Molar深色语义token、真实组件API、同义图标一致性、组件标准外观 | 所有适用的Molar页面继承；用户明确变更按审批政策处理 |
| Pattern Constraints | Header/Navigation/SidePanel文档规定的组件尺寸及角色；工作流配方内面板位置、节点轴线、选择行为 | 只在采用该模式时继承。ToolHeader与沉浸式工具页有不同角色，不能强套后台壳 |
| Reference Measurements | 1440×900、x/y坐标、样例内容高、设置列两边241、示例行数 | 作为该视口检查值。241应由居中公式推导，不在其他宽度写死 |
| Flexible Regions | README允许新模式由token组合、原配方说明的主内容弹性、设置列max-width与业务替换 | 可在不改变业务含义/既有规范的范围调整分区、内容宽度、滚动关系及密度 |
| Example Content | content占位文字、团队名、记录条数、某行选中或错误示例 | 根据业务替换；不强迫新任务带入演示错误或字段 |

后台配方的20边距、52Header、12间距是已确认后台模式的基准。它们不因此成为沉浸工具页或任何未来页面的全局强制量值。单张样例量值相同不能证明全局规范。信息不足时记录证据缺口，不自行提升规范等级。

## 推导流程

先确定完成任务所需的信息和动作，再保留适用的外壳与组件，设计各区域的层级和依赖。逐项检查主次操作、扫描顺序、信息密度、长内容扩展、独立滚动、弹层可用空间、不同视口、加载/错误/展开等状态对尺寸的影响。响应式断点没有设计依据时标为实现假设并运行验证，不能归称Figma规则。

Direct Match通常AUTO APPLY。Adapted Match中不改变任务语义的局部适配可以自动执行，并记录约束继承及差异。重要New Pattern、改变一级导航或核心工作流时进入PROPOSE & CONFIRM，先完成可独立验证的局部结构，再用自然语言汇总推荐与替代。权限、安全、不可逆后果或规范冲突按BLOCK / ESCALATE处理相关部分。

本地案例不足时，遵循decision-engine.md的外部研究流程。外部模式仅帮助任务结构和交互推理，继续使用Molar组件与图标。批准某一页面不自动批准新Common Layout。只有用户明确批准为可复用模式时，才记录适用条件、参考页面、组件依赖、规则版本与回归，再提升为正式Pattern。

## 验收

Direct Match核验真实导入、匹配区域与测量值，和核心任务的完整路径。Adapted Match核验哪些约束继续生效、何处因业务调整，以及高密度/长文本/错误状态下的滚动与操作可达性。New Pattern核验目标适配、研究证据、方案比较、审批边界和未批准状态。三个场景均评估Design Goal/UX并提供运行检查；对未批准的新交互只能制作隔离Proposal，不能改变已有页面或公共API。
