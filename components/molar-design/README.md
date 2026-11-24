# Molar Design System

Molar 深色主题 React 组件库,样式 1:1 还原自 Figma 组件库「🔹 Molar重构组件库」。

## 安装与引入

```tsx
import { Button, PlusIcon, Toaster, toast } from '@molar/design-system';
import '@molar/design-system/style.css'; // 字体 + token + 全部组件样式,只需引一次

export function App() {
  return (
    <>
      <Button variant="primary" icon={<PlusIcon />} onClick={() => toast.success('已创建')}>新建任务</Button>
      <Toaster /> {/* 放一次,toast() 才能显示 */}
    </>
  );
}
```

依赖:React 18+。

## 目录结构

```
src/
├── index.ts                  # 统一导出
├── styles/                   # 全局样式
│   ├── tokens.css            # 颜色 token(来自 Figma Dark.tokens.json,不要手改)
│   ├── fonts.css             # Inter 字体
│   └── base.css              # reset + 通用布局类
├── icons/index.tsx           # 全部图标组件(SVG,currentColor 着色)
├── utils/                    # cx(拼类名)、useSlideIndicator(滑动指示器)、usePresence(关闭动画)
└── components/
    └── button/
        ├── Button.tsx        # 组件
        ├── button.css        # 样式
        ├── interface.ts      # Props 类型
        ├── index.ts          # 导出
        └── index.md          # 用法 + API 表(前端和大模型都读这一份)
playground/                   # 本地预览页,展示每个组件的全部变体和状态
reference/                    # 迁移前的 HTML 版验收页,作为样式基准
```

## 组件

| 组件 | 用途 | 文档 |
|---|---|---|
| Button | 按钮 | [button/index.md](src/components/button/index.md) |
| Input / Textarea | 单行 / 多行输入 | [input/index.md](src/components/input/index.md) |
| Field | 表单项:标签、必填、提示、报错、说明 | [field/index.md](src/components/field/index.md) |
| Checkbox / Radio | 多选 / 单选 | [checkbox/index.md](src/components/checkbox/index.md) |
| Toggle | 开关 | [toggle/index.md](src/components/toggle/index.md) |
| Switcher | 分段切换(也是 Figma Tab 的 Fill 类型) | [switcher/index.md](src/components/switcher/index.md) |
| Tabs | 下划线标签页(Figma Tab 的 Outline 类型) | [tabs/index.md](src/components/tabs/index.md) |
| Toast / toast() | 顶部轻提示,函数调用,需在根部放一次 `<Toaster />` | [toast/index.md](src/components/toast/index.md) |
| Tooltip | 悬停文字提示 | [tooltip/index.md](src/components/tooltip/index.md) |
| Dialog | 模态对话框 | [dialog/index.md](src/components/dialog/index.md) |
| ActionBar | 表格多选后的批量操作栏 | [actionbar/index.md](src/components/actionbar/index.md) |
| Pagination | 分页(表格分页 / 工具内帧数条) | [pagination/index.md](src/components/pagination/index.md) |
| Table | 表格,表头排序 / 筛选 | [table/index.md](src/components/table/index.md) |
| Label | 状态、节点、工具类型标签 | [label/index.md](src/components/label/index.md) |
| IconButton | 纯图标按钮(表格操作列、工具栏) | [iconbutton/index.md](src/components/iconbutton/index.md) |
| Search | 工具栏搜索框 | [search/index.md](src/components/search/index.md) |
| Filter / FilterGroup / FilterPanel | 筛选按钮、按钮组、多条件筛选面板 | [filter/index.md](src/components/filter/index.md) |
| Select / Dropdown / Menu | 选择器、下拉菜单 | [dropdown/index.md](src/components/dropdown/index.md) |
| DatePicker / DateRangePicker | 日历卡片、日期区间输入框 | [datepicker/index.md](src/components/datepicker/index.md) |
| Header / Avatar | 顶部导航卡片 | [header/index.md](src/components/header/index.md) |
| Navigation | 左侧导航(展开 / 收起) | [navigation/index.md](src/components/navigation/index.md) |
| SidePanel | 侧边配置面板(工作流 / 工具内 / 工具配置) | [sidepanel/index.md](src/components/sidepanel/index.md) |
| NodeCard / NodeFlow | 工作流节点卡片、垂直节点流程 | [nodecard/index.md](src/components/nodecard/index.md) |
| ToolTypeIcon / ToolItem / Toolbar / ToolCanvas / ToolComponent / ToolContainer / ToolPreview | 工具类型图标、操作面板项、默认工具栏、编辑页画布(拖放 / 预览)、组件容器、预览卡 | [tool/index.md](src/components/tool/index.md) |
| Questionnaire | 问卷(Edit / Preview,单选 / 多选 / 填空,子问题联动) | [questionnaire/index.md](src/components/questionnaire/index.md) |
| AVPlayer | 音视频播放器(Audio / Video,真实播放、倍速、拖动进度、循环、全屏) | [avplayer/index.md](src/components/avplayer/index.md) |
| ToolHeader | 工具页顶部工具栏(返回 + 标题 + 填充/瀑布切换 + 图标操作 + 预览开关 + 应用布局) | [toolheader/index.md](src/components/toolheader/index.md) |
| InToolLayout / InToolHeader / InToolToolbar / InToolReviewActions / CollapsibleToolSidePanel / ReviewInput | 工具内工作台、审核顶栏、可折叠侧栏与点击组件判定；本地示例 `/in-tool.html` | [intool/index.md](src/components/intool/index.md) |

其余组件正在从 `reference/` 迁移。

## 本地开发

```bash
npm install
npm run dev        # 打开 http://localhost:5180 预览
npm run typecheck
npm run build      # 输出 dist/index.js、dist/index.d.ts、dist/style.css
```

## 给大模型的约定

从组件包的 [COMPONENT_USAGE.md](COMPONENT_USAGE.md) 进入，按需读取组件文档、[Common Layout](references/common-layout/layouts.md) 和[错误展示规则](references/audit/input-state-rules.md)。`reference/HTML-SKILL.md` 是归档的 HTML 版本，不作为当前组件调用入口。

1. 生成页面时只用本库导出的组件,props 取值以各组件 `index.md` 的 API 表为准。
2. 不要硬编码颜色、尺寸、圆角;需要自定义布局时用 `tokens.css` 里的 CSS 变量。
3. 每个组件的 `index.md` 里有"选哪个 variant"和"不要这样用",生成前先读。
4. 深色主题:页面底色 `--molar-system-neutral-background-1`(#0B0D0E),正文 12px。

## 新增组件的规范

每个组件一个文件夹,固定 5 个文件:`Component.tsx`、`component.css`、`interface.ts`、`index.ts`、`index.md`。CSS 类名沿用 `.m-` 前缀,数值必须来自 Figma,迁移时与 `reference/` 中对应页面逐项对比计算样式。
