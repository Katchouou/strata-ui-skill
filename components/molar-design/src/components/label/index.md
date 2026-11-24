# Label 标签

在表格或卡片里显示状态、当前节点、工具类型等短文本。Figma Table Label `2850:48564` / `2151:31860`。

## 1 · 引入

```tsx
import { Label } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Label type="node-status" status="active" />            {/* ● 进行中 */}
<Label type="current-node" status="review" />           {/* 审核 + 橙色节点图标 */}
<Label type="tool-type" status="point-cloud" />         {/* 点云3D 色块标签 */}
<Label type="text-content" status="label">帕梅拉</Label> {/* 蓝色浅底标签 */}
<Label type="text-content">普通灰字</Label>
```

不传 `children` 时显示默认文字(见第 3 节);传了就替换默认文字,颜色和图标不变。

## 3 · 选哪种 type

| `type` | `status` 取值 → 默认文字 | 样式 | 用在哪里 |
|---|---|---|---|
| `node-status` | `active` 进行中 · `not-started` 未开始 · `completed` 已完成 · `paused` 已暂停 · `ended` 已结束 | 6×6 圆角色点 + #F2F2F2 文字 | 任务状态列 |
| `current-node` | `annotation` 标注 · `internal-review` 标注内审 · `review` 审核 · `acceptance` 验收 · `passed` 合格 | 14×14 节点图标 + #F2F2F2 文字 | 当前节点列 |
| `tool-type` | `image` 图像 · `text` 文本 · `audio` 音频 · `point-cloud` 点云3D | 高 24 浅色底标签,14 图标 + 彩色文字 | 工具 / 数据类型列 |
| `text-content` | `rest`(默认)· `label` | `rest` 为 #AAAAAA 纯文字;`label` 为蓝色浅底标签 | 人名、标签等自由文本,必须传 `children` |

色点颜色:进行中 #006AFF · 未开始 #AAAAAA · 已完成 #1E9F56 · 已暂停 #AE7929 · 已结束 #5C5C63。

## 4 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `type` | `'node-status' \| 'current-node' \| 'tool-type' \| 'text-content'` | 必填 | 见第 3 节 |
| `status` | 随 `type` 变化,见第 3 节 | `text-content` 下默认 `'rest'`,其余必填 | 状态 |
| `children` | `ReactNode` | 默认文字 | 替换默认文字 |
| `className` / `style` | | | 作用在外层 `span` |

## 5 · 尺寸规格

- **node-status / current-node / text-content rest**:字号 12 / 行高 18,图标与文字间距 6。
- **tool-type / text-content label**:高 24,内边距 4×8,圆角 8,图标与文字间距 4,字号 12 / 行高 16;文字为主色的 80% 透明度,底色为 8% 透明度(图像 #51A2FF · 文本 #D49F55 · 音频 #AA7FD5 · 点云 #44DAB9)。

## 6 · 不要这样用

- 不要把 Label 当按钮用,它没有交互状态。
- 不要自己拼色点或改颜色,状态颜色由 `status` 决定。
