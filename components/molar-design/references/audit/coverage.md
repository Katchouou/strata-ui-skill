# Component Capability & Rule Coverage Audit

本轮静态审计覆盖src/index.ts公开的63个运行时导出，其中60个UI组件、一个hook、一个服务对象和一个常量，分布于27个组件目录。所有目录具备index.md、interface.ts、实现和样式；存在17份React Playground演示。仓库原package scripts只有dev/build/typecheck，本轮未找到既有独立自动测试套件。原有页面及Common Layout包含浏览器回归记录，但不等于全组件状态矩阵。

[capabilities](capabilities.json)记录每个公开导出的真实自定义Props、类型分支、源位置及每组CSS状态选择器。原生HTML继承属性不重复展开，样式选择器存在不代表运行行为已经验证。更新工具为scripts/audit-capabilities.mjs。可验证的规则分类、风险与证据见[rules.json](rules.json)，表单组合见[input-state-rules.md](input-state-rules.md)，运行结果由evaluations/results.json记录。

## 全组件覆盖

| 组件组 | 已有能力与组合 | 已观察边界 / 本轮验证程度 |
| --- | --- | --- |
| Button | variant、size、icon、iconOnly、chevron、disabled、htmlType、点击；hover/pressed/focus | 无loading prop或请求生命周期；disabled原生拦截，运行测试 |
| IconButton | icon、variant、aria-label、原生按钮事件/disabled | 图标与可访问名称由调用方提供；运行以组件调用为证据 |
| Input / Textarea | outline/fill、大小、错误、前后槽、清空、受控/非受控、native事件 | Textarea没有status prop；Input clear与disabled/readOnly冲突已在受控夹具复现 |
| Field | label、必填星号、tooltip、error、description、水平/垂直、login上下文 | 错误文案、caption与输入外观独立；不提供验证器或文案自动ARIA关联 |
| Checkbox / Radio | native checked/defaultChecked/change、disabled、indeterminate及分组 | 原生radio name/value分组，布尔交互；无异步业务含义 |
| Toggle | checked/defaultChecked、boolean onChange、disabled、label位置与bordered | 回调参数是boolean；已由既有页面验证，不是事件对象 |
| Switcher | options、受控值、默认值、禁用项、动画 | 单选/开关语义区分；view change由页面接线 |
| Tabs | items、activeKey/defaultActiveKey、disabled、动画 | 不是Header/SidePanel的替代外观；键盘完整性未做全量运行验证 |
| Toast / Toaster / toast | success/info/error/loading/warning、关闭、超时、同id替换 | loading只显示反馈，不阻止操作；错误用alert角色，运行测试 |
| Dialog | open、close、status、size、footer、确认、Esc、mask、focus trap/恢复、body锁滚动 | 没有提交等待状态机；组合下拉Esc应先关内层，运行测试 |
| Tooltip | title/content、placement/align、open、delay、fit、触发子节点 | 非交互说明，关键任务信息不能只置于hover提示；长内容小屏需额外验证 |
| Menu / Dropdown / Select | 单/多/操作模式、受控选择/open、搜索、分组、禁用、portal、keyboard | useFloating/useDismiss已有翻转/限高和层级Esc逻辑；非所有popover都保证超宽内容适配 |
| ActionBar | count、actions、onClose；组合Small Outline Button | 只在页面存在行选择时显示；选中管理属于页面 |
| Pagination | table/frame类型、total/pageSize/current、默认值、change、jumper、disabled | 数据请求、边界数据更新与搜索重置页码由页面负责 |
| Table | 列定义/render槽、sort/defaultSort、筛选图标、selectedRowKeys、rowClick | 排序可依列sorter；筛选请求、空数据说明、loading/error/权限无内置状态props |
| Filter / FilterGroup / FilterPanel | default/multi、count、active/selected/disabled、条件草稿/应用/清除 | 应用与编辑分离在文档有明确规则；Filter需配Dropdown，运行回归扩展待续 |
| Search | outline/fill、受控/默认、清空、Enter与IME处理 | 不自带数据查询、debounce或权限；disabled清空外观与可点击性需按CSS核验 |
| DatePicker / DateRangePicker | 日/月、单/区间、footer、受控值、确认/清空、受控open、disabled | 部分参数在不同mode适用；日期业务范围规则由页面提供 |
| Header / Avatar | logo、items、active/defaultKey、onChange、extra、头像src/内容 | items为空隐藏标签/分隔线；无页面路由；已做既有页面运行回归 |
| Navigation | items/icon、active/defaultKey、collapsed/default、回调 | 布局层级、菜单数量与hover意图有文档，64/162宽；权限过滤是页面规则 |
| Label | type/status对应标签色与图标、children | 非交互，loading/error输入态不适用；不能用作按钮 |
| NodeCard / NodeCardIcon / NodeFlow | compact/editable、type、team、selected、readOnly、onDelete、连线 | selected需页面维护，readOnly仅透明度；已有取消选择回归；78/80量值差异仍在 |
| SidePanel及14个部件 | workflow/tool/config、tabs/title/footer、表单、团队、折叠、添加/移除、锁/眼/删 | 配置数据、任务流程执行不内置；工作流标签高度与Figma有差异 |
| Tool各组件与ToolCanvas | 类型、容器、编辑/预览、拖放、选择、键盘快捷、尺寸与填充/瀑布 | 工具内容布局不是工作流图；复杂拖拽、媒体及PDF未做本轮全量运行验证 |
| Questionnaire | edit/preview、问题树、答案、选择、父子联动 | edit不试答，key唯一；真实业务校验/后端提交未内置 |
| AVPlayer | 音/视频、src/poster、播放进度、静音、速度、视频循环、全屏及ref | native媒体与浏览器autoplay策略相关；本轮无媒体素材测试，不声称运行全通过 |
| ToolHeader | 标题/返回、tabs、actions、preview、heightScale/fit、主动作 | 只服务工具编辑页，不能替换全局Header；loading/发布权限非内置 |

## 优先发现

1. Caption与Error并非缺失。Field将两者独立渲染，顺序为error、caption。FieldDemo同时传error与description但未传Input.status，体现渲染通道独立。这仅证明既有能力；2026-11-18用户已批准按提示关联、仅描边和Tooltip分流，新页面不默认双通道追加下方错误行。Field文档的旧调用要求与新规则冲突，已在用户进一步明确要求后同步文档及Input错误颜色，见input-state-rules.md。
2. Input allowClear的处理函数未检查disabled/readOnly，清除按钮也未设置disabled。native input限制不等于整个复合组件限制。浏览器受控夹具已确认两种情况下原值均被清空；未穷举受控/非受控全部组合。组件源保持原样。
3. Field.required只画星号；Field未自动将描述和错误与输入进行aria-describedby关联。前者是既有API边界，后者是可访问性完善项，不能编造已实现。
4. Button无loading prop、Dialog无异步确认拦截，Toast.loading不会锁定按钮。页面必须单独管理等待、防重复提交、失败/重试和数据保留。
5. Table目前只渲染rows，没有empty/loading/error/permission slot；相应页面状态可用现有组件组合，新增公共API需审批。
6. input/index.md仍写Select“后续批次提供”，而Select已公开导出。历史reference/SKILL.md与React入口同名，存在误路由风险；本轮保留其原文字节并改名reference/HTML-SKILL.md，供显式阅读，React根入口继续使用molar-design。
7. Common Layout的Figma原始尺寸与React差异已存在，不重复创建或覆盖。响应式断点与图执行权限规则尚未批准。

## 页面状态覆盖边界

初次加载、空数据、无搜索结果、部分失败、权限受限、请求失败、成功、未保存更改、防重复和不同密度没有统一的完整页面状态层。已有Toast/Dialog/Label/禁用组件只是可组合能力。按任务选择适用状态，权限和破坏性范围要先确认。现有设置、列表和工作流回归保留；本轮隔离表单与实际Skill生成页面用于补充典型组合，不宣称全产品覆盖。

视觉比较当前含Common Layout区域几何与原截图人工审查，尚无覆盖全部组件的自动截图差分基准。审计覆盖范围为静态所有公开组件与高风险运行组合，运行未测部分明确保留。
