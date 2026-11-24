# Switcher 分段切换

在 2–4 个选项之间切换,选中项有深色底块,切换时底块滑动。Figma 组件集 `2099:20390`;Figma Tab 组件的 Fill 类型也是它。

## 1 · 引入

```tsx
import { Switcher } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Switcher options={['标注', '修订']} value={mode} onChange={setMode} />

<Switcher
  defaultValue="grid"
  options={[
    { value: 'list', icon: <ListIcon />, ariaLabel: '列表视图' },
    { value: 'grid', icon: <GridIcon />, ariaLabel: '网格视图' },
  ]}
/>

<Switcher options={[{ value: 'a', label: '全部' }, { value: 'b', label: '已归档', disabled: true }]} />
```

## 3 · 文字型还是图标型

| 类型 | Figma Type | 选项尺寸 | 容器内边距 | 用在哪里 |
|---|---|---|---|---|
| 文字 | Text | 高 24,最小宽 80,内边距 4×16 | 4 | 标注/修订、填充/瀑布这类模式切换 |
| 图标 | Icon | 28×20,内边距 4×8,图标 12 | 2 | 列表/网格这类视图切换 |

所有选项都只有 `icon`、没有 `label` 时,自动用图标型尺寸。图标型选项请写 `ariaLabel`。

## 4 · 状态

| 状态 | 外观 |
|---|---|
| 默认 | 文字 #8894AE,透明底 |
| 悬停 | 底 #2D3036,文字 #F2F2F2 |
| 选中 | 底 #242628,文字 #F2F2F2 |
| 禁用 | 文字 #F2F2F2@60%,不可点击 |

## 5 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` | `Array<string \| SwitcherOption>` | — | 字符串是 `{ value, label }` 的简写 |
| `value` | `string` | — | 受控选中值 |
| `defaultValue` | `string` | 第一个选项 | 非受控初始值 |
| `onChange` | `(value: string) => void` | — | 选中其他选项时触发 |
| `animated` | `boolean` | `true` | 选中底块滑动动画(0.22s) |
| `className` / `style` | | | 作用在外层容器 |

`SwitcherOption`:

| 字段 | 类型 | 说明 |
|---|---|---|
| `value` | `string` | 唯一值 |
| `label` | `ReactNode` | 文字 |
| `icon` | `ReactNode` | 图标 |
| `disabled` | `boolean` | 禁用该选项 |
| `ariaLabel` | `string` | 读屏名称,图标型必填 |

外层带 `role="radiogroup"`,每个选项带 `role="radio"` 和 `aria-checked`。

## 6 · 尺寸规格

容器底色 #101112,圆角 8,选项间距 4;选项圆角 8,字号 12 / 行高 18。

## 7 · 不要这样用

- 超过 4 个选项时改用 Tabs 或下拉选择。
- 不要用 Switcher 做"开/关",用 Toggle。
