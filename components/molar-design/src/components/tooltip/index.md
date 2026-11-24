# Tooltip 文字提示

鼠标悬停或键盘聚焦到元素上时,显示一段说明。Figma Tooltip `2483:33699`。

## 1 · 引入

```tsx
import { Tooltip } from '@molar/design-system';
```

## 2 · 用法

把触发元素包在 `<Tooltip>` 里:

```tsx
<Tooltip title="自动分配" content="按成员当前任务量,把新任务平均分给团队内的成员。">
  <Button variant="ghost" iconOnly icon={<CircleIcon />} aria-label="说明" />
</Tooltip>

<Tooltip content="仅正文的提示" placement="bottom" align="center">
  <span>悬停我</span>
</Tooltip>
```

提示框渲染在 `document.body` 下,不会被父容器的 `overflow: hidden` 裁掉。

## 3 · 位置

`placement` 决定提示框在触发元素的哪一侧,`align` 决定箭头在那条边上的位置。箭头始终指向触发元素中心。

| `placement` | 提示框位置 | 箭头所在边 | Figma Arrow Direction |
|---|---|---|---|
| `top`(默认) | 上方 | 下边 | Below |
| `bottom` | 下方 | 上边 | Above |
| `left` | 左侧 | 右边 | After |
| `right` | 右侧 | 左边 | Before |

| `align` | 上 / 下方时 | 左 / 右侧时 | Figma Arrow Position |
|---|---|---|---|
| `start` | 箭头靠左 | 箭头靠上 | Start |
| `center` | 居中 | 居中 | Center |
| `end`(默认) | 箭头靠右 | 箭头靠下 | End |

空间不够时自动换到另一种对齐,或翻到对侧,保证提示框完整显示在窗口内。

## 4 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `content` | `ReactNode` | — | 正文,12/400/行高 16 |
| `title` | `ReactNode` | — | 标题,14/600,可不传 |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | 见上表 |
| `align` | `'start' \| 'center' \| 'end'` | `'end'` | 见上表 |
| `open` | `boolean` | — | 传入后由你控制显隐;不传则悬停 / 聚焦时显示 |
| `delay` | `number` | `100` | 悬停多少毫秒后显示 |
| `fit` | `boolean` | `false` | 宽度随文字(超过 240 才换行),用于菜单名这类短提示 |
| `children` | `ReactElement` | — | 触发元素,只能是一个元素 |

显示时触发元素会带上 `aria-describedby`,读屏软件能读到提示内容。

## 5 · 尺寸规格

宽 240 固定(`fit` 时随文字,最宽 240) · 内边距 8/8/10/8 · 标题与正文间距 4 · 底色 #2D3036 · 1px 描边 #646B78@20% · 圆角 4 · 阴影 0 0 2 rgba(0,0,0,.12) + 0 4 8 rgba(0,0,0,.14) · 箭头 12×8,距端点 16。

## 6 · 不要这样用

- 不要在提示里放按钮、链接等可点击内容,鼠标移过去时提示可能已关闭。
- 不要用它展示关键信息,触屏设备上没有悬停。
- 正文控制在 3 行以内;更长的说明放到页面里。
