# Button 按钮

触发一个操作。Figma 组件集 `2002:2669`(Type × Style × State × Size + 布尔 Icon / Chevron);`brandText` 来自组件 `2102:7617`。

## 1 · 引入

```tsx
import { Button } from '@molar/design-system';
import '@molar/design-system/style.css';
```

## 2 · 用法

```tsx
<Button variant="primary" icon={<PlusIcon />}>新建任务</Button>
<Button variant="outline" size="small">分配团队</Button>
<Button variant="ghost" size="small">取消</Button>
<Button variant="subtle" iconOnly icon={<BellIcon />} aria-label="通知" />
<Button variant="brandText" icon={<PlusIcon />}>添加团队</Button>
<Button variant="secondary" chevron>更多操作</Button>
<Button variant="primary" disabled>提交</Button>
```

## 3 · 选哪个 variant

| variant | Figma Style | 用在哪里 |
|---|---|---|
| `primary` | Primary | 页面或弹窗里唯一的主操作:新建、提交、确定 |
| `secondary` | Secondary | 默认按钮,次要操作 |
| `outline` | Outline | 与主操作并列的次要操作,批量操作栏里的按钮 |
| `ghost` | Transparency | 低强调的文字按钮:取消、返回 |
| `subtle` | Subtle Grey | 纯图标按钮,无底色,hover 出现灰底 |
| `iconFill` | Icon fill | 纯图标按钮,常驻灰底 |
| `brandText` | — | 蓝色文字按钮,用于"添加团队""新建任务"这类行内新增 |

`subtle` 和 `iconFill` 配合 `iconOnly` 使用。

## 4 · 状态

- hover / pressed 由 `:hover` / `:active` 自动生效。做静态示意稿时可加 `className="is-hover"` 或 `"is-pressed"` 固定该状态。
- `disabled`:整个按钮透明度 0.4,不响应点击,不改颜色。

## 5 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'subtle' \| 'ghost' \| 'iconFill' \| 'brandText'` | `'secondary'` | 视觉样式,名称对应 Figma Style |
| `size` | `'large' \| 'medium' \| 'small' \| 'mini'` | `'large'` | 高度 32 / 28 / 24 / 16px;`mini` 只用于 `iconOnly` |
| `icon` | `ReactNode` | — | 前置图标,放在 16×16 的格子里 |
| `iconOnly` | `boolean` | `false` | 方形纯图标按钮,宽等于高;此时 `children` 不渲染,请传 `aria-label` |
| `chevron` | `boolean` | `false` | 尾部下拉箭头 |
| `disabled` | `boolean` | `false` | 透明度 0.4,不触发 `onClick` |
| `htmlType` | `'button' \| 'submit' \| 'reset'` | `'button'` | 原生 `type` |
| `onClick` | `(e: MouseEvent<HTMLButtonElement>) => void` | — | `disabled` 时不触发 |
| `children` | `ReactNode` | — | 按钮文案 |
| `className` | `string` | — | 追加的类名 |

其余原生 `<button>` 属性(`aria-*`、`data-*`、`title`、`form` 等)直接透传。`ref` 指向 `<button>` 元素。

## 6 · 尺寸规格

| | 值 |
|---|---|
| 高度 | large 32 · medium 28 · small 24 · mini 16 |
| 最小宽度 | 80(`iconOnly` 无最小宽度) |
| 内边距 | 6 × 12 |
| 圆角 | 8 |
| 图标与文字间距 | 8 |
| 字号 | 12 / 行高 18 / 字重 400 |
| 内阴影 | `inset 0 -2px 13.4px -2px rgba(14,56,88,.17)`;`outline`、`ghost`、`subtle`、`brandText` 没有(后三种默认完全透明,无底色) |

## 7 · 不要这样用

- 不要给 `iconOnly` 按钮传文字,文字不会显示;改用 `aria-label` 或 `title`。
- 一个区域里只放一个 `primary`。
- 不要用 `style` 覆盖颜色,需要新样式先在 Figma 里补上再加 variant。
