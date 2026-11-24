# ToolHeader 工具栏

工具编辑页顶部的整条工具栏。Figma `Frame 2090054615`(`2178:26403`)。对照页 `reference/examples/_accept-tool.html` 的「Tool Header 工具栏（1400×52）」。

左边是返回、标题和填充 / 瀑布切换;右边是图标操作、预览开关和「应用布局」主按钮。

## 1 · 引入

```tsx
import { ToolHeader } from '@molar/design-system';
import type { ToolHeaderProps, ToolHeaderAction } from '@molar/design-system';
```

## 2 · 用法

```tsx
// 和 Figma 一样的一整条(默认四个图标操作 + 预览 + 应用布局)
const [layout, setLayout] = useState('填充');
const [preview, setPreview] = useState(false);
<ToolHeader
  title="问卷设置"
  tabs={['填充', '瀑布']}
  activeTab={layout}
  onTabChange={setLayout}
  preview={preview}
  onPreviewChange={setPreview}
  onBack={() => history.back()}
  onAction={(key) => {
    // key: 'upload' | 'download' | 'reset' | 'delete'
  }}
  onPrimaryClick={applyLayout}
/>

// 自定义图标操作(16 的图标;12 的图标加 small)
<ToolHeader
  title="问卷设置"
  actions={[
    { key: 'upload', icon: <UploadIcon />, label: '上传', onClick: upload },
    { key: 'reset', icon: <ResetIcon />, label: '重置', small: true, disabled: !dirty },
  ]}
/>

// 瀑布模式(Figma 754:5701):填充 / 瀑布后面多一组画布高度 − 1.8x + | 适应
<ToolHeader
  title="问卷设置"
  tabs={['填充', '瀑布']}
  activeTab="瀑布"
  heightScale={scale}            // 只在瀑布模式传;1.0–3.0,每次 0.1
  onHeightScaleChange={setScale}
  fit={fit}                      // 适应:画布整体缩放到一屏,scale > 1 才能点
  onFitChange={setFit}
/>

// 画布为空(Figma 625:45182):删除和预览禁用
<ToolHeader title="问卷设置" disabledActions={['delete']} previewDisabled />

// 只要左半边:隐藏图标、预览和主按钮
<ToolHeader title="问卷设置" actions={[]} previewLabel={null} primaryText={null} />
```

## 3 · 选哪种 / 状态

| 部分 | 行为 |
|---|---|
| 返回 | 箭头 #8894AE + 文字 #F2F2F2;悬停时箭头变 #F2F2F2 |
| 填充 / 瀑布 | 单选,和 Switcher 一样丝滑切换:#242628 底块 .22s 滑到选中项,选中字 #FFF;未选中悬停字变 #F2F2F2 |
| 图标操作 | 默认 #AAAAAA;悬停底 rgba(136,148,174,.1)、图标 #F2F2F2(同 IconButton `default`) |
| 删除 | 悬停时图标变 #D44D64;禁用时 50%、图标 #5C5C63,悬停不变 |
| 预览禁用 | `previewDisabled`:整块 50%,文字 #5C5C63,开关不可点(画布为空时) |
| 画布高度(瀑布) | − / + 每次 0.1,到 1.0 / 3.0 时对应按钮禁用;值 12 / 20 500 #FFF;适应在 > 1.0 时可点,打开后图标 #51A2FF |
| 预览 | 点开关或点「预览」文字都能切换 |
| 应用布局 | 悬停换品牌悬停色,按下回到 #006AFF;`primaryDisabled` 时 50% 透明、不可点 |
| 键盘聚焦 | 返回 / 切换 / 主按钮显示 2px 品牌聚焦环 |

- 不传 `tabs` 就没有切换;`title` 不传时,返回后面的竖线也不显示。
- 右边三块(图标、预览、主按钮)任意隐藏,竖线只在图标组和后面的块都在时才出现。

## 4 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `backLabel` | `ReactNode \| null` | `'返回'` | `null` 隐藏返回 |
| `onBack` | `(e) => void` | — | 点返回 |
| `title` | `ReactNode` | — | 标题,如 `问卷设置` |
| `tabs` | `Array<string \| ToolHeaderTab>` | — | `{ key, label, disabled? }`;字符串等同 `{ key: s, label: s }` |
| `activeTab` / `defaultActiveTab` / `onTabChange` | `string` | 第一项 | 当前切换项,受控 / 非受控 |
| `actions` | `ToolHeaderAction[]` | 上传 / 下载 / 重置 / 删除 | `{ key, icon, label, small?, disabled?, danger?, onClick? }`(`danger`:悬停变红,默认的删除有);`[]` 隐藏 |
| `onAction` | `(key: string) => void` | — | 任意图标操作被点击,在 action 自己的 `onClick` 之后调用 |
| `disabledActions` | `string[]` | — | 要禁用的操作 key,如 `['delete']` |
| `previewDisabled` | `boolean` | `false` | 预览禁用 |
| `heightScale` / `onHeightScaleChange` | `number` | — | 瀑布画布高度;传了才显示这组控件 |
| `heightScaleMin` / `heightScaleMax` | `number` | `1` / `3` | 范围 |
| `fit` / `onFitChange` | `boolean` | `false` | 适应 |
| `previewLabel` | `ReactNode \| null` | `'预览'` | `null` 隐藏预览开关 |
| `preview` / `defaultPreview` / `onPreviewChange` | `boolean` | `false` | 预览开关,受控 / 非受控 |
| `primaryText` | `ReactNode \| null` | `'应用布局'` | `null` 隐藏主按钮 |
| `primaryIcon` | `ReactNode \| null` | `<WidgetIcon />` | 主按钮图标(14);`null` 不要图标 |
| `primaryDisabled` | `boolean` | — | 禁用主按钮 |
| `onPrimaryClick` | `(e) => void` | — | 点主按钮 |
| `className` / `style` | | | 作用在外层 `div`;宽度用 `style` 或外层布局给 |

默认操作的 key:`'upload' | 'download' | 'reset' | 'delete'`(类型 `ToolHeaderDefaultActionKey`)。

## 5 · 尺寸规格

- **整体**:高 52,内边距 12 × 20,底 #17191A,圆角 16,左右两组两端对齐。Figma 宽 1400,组件本身不定宽。
- **每组**:元素间距 16;竖线 1 × 12 #5C5C63。
- **返回**:箭头 16(#8894AE)+ 间距 10 + 文字 12 / 18 #F2F2F2。
- **标题**:12 / 20 #FFF。
- **填充 / 瀑布**:外框底 #101112、圆角 8、内边距 4、间距 4;每项高 28、内边距 4 × 16、圆角 8、文字 12 / 20 #8894AE。
- **图标操作**:按钮 24 × 24、圆角 8,间距 4;图标 16(重置 12),#AAAAAA。
- **预览**:高 32,内边距 6 × 12,底 #242628,圆角 8;文字 12 / 20 #F2F2F2 + 间距 8 + Toggle。
- **画布高度(瀑布)**:底 #101112,圆角 8,内边距 4,间距 8;− / + / 适应按钮 24 × 24(图标线 1px #AAAAAA,适应图标 12);值和按钮间距 8;竖线 1 × 12 #5C5C63。
- **应用布局**:高 32,内边距 6 × 12,圆角 8,底 #006AFF;图标 14 + 间距 4 + 文字 12 / 18 #F2F2F2。

## 6 · 不要这样用

- 不要把它当页面通用顶栏用。产品顶部导航用 `Header`,这条只放在工具编辑页里。
- 不要往 `actions` 里塞带文字的按钮。这里只放 24 × 24 的图标按钮,文字操作放主按钮或页面里。
- 不要放两个主按钮。需要第二个操作就放进图标操作。
- 不要自己拼 `.m-toolhdr__tab` 做别的切换;别处的切换用 `Switcher` 或 `Tabs`。
- 图标操作的 `label` 不要省,按钮没有可见文字,读屏只能靠它。
