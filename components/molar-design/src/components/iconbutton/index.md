# IconButton 图标按钮

只有图标、没有文字的小按钮,用在表格"操作"列、工具栏和页头右侧。

## 1 · 引入

```tsx
import { IconButton, MoreIcon, BellIcon } from '@molar/design-system';
```

## 2 · 用法

```tsx
<IconButton icon={<MoreIcon />} aria-label="更多" onClick={openMenu} />
<IconButton variant="default" icon={<BellIcon />} aria-label="通知" />
```

## 3 · 选哪个 variant

| `variant` | class | 区别 | 用在哪里 |
|---|---|---|---|
| `subtle`(默认) | `.m-iconbtn` | 悬停立即变色 | 表格操作列、工具栏 |
| `default` | `.m-iconbtn--default` | 悬停有 .12s 过渡 | 页头右侧图标 |

两者外观相同:静止时 #AAAAAA 无底色;悬停底色 rgba(136,148,174,.1),图标变 #F2F2F2。

需要带文字或主色的按钮时,用 `Button` 的 `iconOnly`。

## 4 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` | `ReactNode` | 必填 | 16×16 图标,如 `<MoreIcon />` |
| `aria-label` | `string` | 必填 | 读屏文字,按钮没有可见文字所以必须写 |
| `variant` | `'subtle' \| 'default'` | `'subtle'` | 见第 3 节 |
| `htmlType` | `'button' \| 'submit' \| 'reset'` | `'button'` | 原生 `type` |
| 其他 | `ButtonHTMLAttributes` | | `onClick`、`disabled` 等直接透传 |

## 5 · 尺寸规格

24×24 · 圆角 8 · 图标 16×16。

## 6 · 不要这样用

- 不要省略 `aria-label`。
- 图标不要超过 16×16。
