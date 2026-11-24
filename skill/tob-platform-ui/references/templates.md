# 页面模板索引

## 当前入口与导航

| 导航 / 任务 | HTML 入口 | 实现 / 配套规则 |
| --- | --- | --- |
| 欢迎（组件样式展示） | `welcome.html`；`index.html` 为同入口 | sample-pages.js |
| 列表页 / 基础表格 | `basic-table.html` | basic-table.js；list.md |
| 列表页 / 高级表格 | `list.html` | templates.js；list.md |
| 列表页 / 卡片列表 | `card-list.html` | card-pages.js；card-list.md |
| 表单页 / 基础表单 | `new.html`；`edit.html?id=…` 为行内编辑入口 | basic-pages.js；form.md |
| 表单页 / 高级表单 | `advanced-form.html`；带 id 为编辑 | advanced-pages.js；form.md |
| 详情页 / 基础详情 | `detail.html` | basic-pages.js；detail.md |
| 详情页 / 高级详情 | `advanced-detail.html` | advanced-pages.js；detail.md |
| 浮层示例 / 抽屉编辑 | `drawer.html` | drawer-pages.js；overlay.md |
| 浮层示例 / 编辑弹窗 | `modal.html` | templates.js；overlay.md |
| 浮层示例 / 选择弹窗 | `select.html` | templates.js；overlay.md |

顺序为欢迎 → 列表页 → 表单页 → 详情页 → 浮层示例。共 11 个导航入口，加基础编辑与 index 别名，共 13 个 HTML 文件。已删除管理页、Dashboard、分步表单、搜索列表、标准列表，不再作为备用页面维护。

## 使用与替换

复制完整 `assets/templates/` 并通过本地静态服务打开入口；所有资源在包内，字体使用系统回退。顶部只显示「ToB Design Skill｜HTML × Figma」文字，无 Logo。导航与品牌在业务交付时按需求替换。

- templates.js：`nav` 是导航唯一来源，`initial` 是列表与基础 / 高级表单详情共用的示例数据；还提供弹窗、分页及通用组件。
- basic-pages.js：`schema` 是基础新增 / 编辑 / 详情唯一字段来源，样页 8 项：记录名称、业务分类、优先级、关联标签、申请数量、处理日期、内容说明、附件资料。
- advanced-pages.js：`groups` 是高级表单 / 详情字段来源。事项信息卡包含基本信息、分类与处理方式两组；第二张卡为处理记录与文件资料。
- drawer-pages.js：明细抽屉独立示例数据、编辑 / 查看态、逐条切换及必填进度。
- query.js / query.css：页面筛选统一选型，详见 list.md；选择弹窗的即时搜索是 overlay.md 中明确的轻量形态，不套用页面查询按钮组。
- sample-pages.js：组件样式展示与高级详情处理历史基础框架；基础表格、卡片列表各有自己的脚本和样式。
- assets/css/themes/ocean.css：海蓝主题；语义成功 / 警告 / 错误色不随品牌色替换。

示例字段、流程、状态和条数不构成所有业务的必备条件。基础表格初始 10 行；高级表格有 7 项筛选、勾选与批量删除，不提供选择记录按钮；卡片列表每次进入默认卡片模式，可手动切换列表模式。

## 布局与交互

- 欢迎页只展示组件，不放常用样页、统计概览或页面快捷入口；去掉多余「欢迎」标题。组件说明下方留 16px，卡内表格不叠加外边距。
- 基础表单单张白卡、单列，提交在左、取消在右，字段下方内联并与输入框左侧对齐。名称 / 下拉 / 日期等相近内容控件 360px，短数值 176px，多行文本 520px，窄屏自适应；下拉提供 7 个示例选项，实际选项数量按业务枚举，不凑数。
- 高级表单双列分组，底部保存 / 取消固定，栏高 64px；仅保留当前两组通用示例字段，实际分组由业务决定。处理记录默认一行空白可填写数据；上传后为蓝色文件条，其他附件为元信息表格。
- 高级详情顶部为蓝色摘要卡，尺寸与配色见 detail.md；明细保持完整字段顺序，示例以充实数据为主、少量空值。
- 明细抽屉标题行高 22px，副标题行高 20px，间距 4px；上传按钮行与附件表格相隔 16px。编辑态提供上一条 / 下一条、必填进度与保存并编辑下一条；查看态无保存栏。
- 选择弹窗无分页，仅带搜索图标的输入框即时筛选；只有表格区滚动，表头、搜索与底部操作保持可见。选中项在搜索变化后保留。
- 列表按自身溢出状态决定操作列是否固定及显示阴影；表头使用主色 00 档。危险按钮红字红描边白底，次按钮禁用使用 gray-10 底、gray-20 边。

## 数据与交付边界

数据使用当前浏览器会话存储，附件仅保存文件名与上传元信息，不向服务器上传；导出为 CSV。内置示例缺少的新字段可以补默认值，但用户已填写或主动留空的值不覆盖。不要把示例历史当作真实事件。

完整样页已包含共享 patterns 样式；单独提取 `assets/patterns/list-form-detail.css` 时需配套 `template-normalization.css`，不要重复加载同一套规则。业务页面的选型、禁止项和验收分别见 form.md、list.md、detail.md、overlay.md、checklist.md。
