# Checkbox 多选框 / Radio 单选框

Figma 组件集 `2035:3575`(Style × Status × State)。Style 为 Standard 时是 Checkbox,Circular 时是 Radio。

## 1 · 引入

```tsx
import { Checkbox, Radio } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Checkbox defaultChecked>标注</Checkbox>
<Checkbox checked={all} indeterminate={some && !all} onChange={(e) => setAll(e.target.checked)}>全选</Checkbox>
<Checkbox disabled>不可选</Checkbox>

<Radio name="mode" value="a" defaultChecked>选项 A</Radio>
<Radio name="mode" value="b">选项 B</Radio>
```

同一组 Radio 用相同的 `name`,浏览器会自动保证只选中一个。

## 3 · 选哪个

| 组件 | Figma Style | 用在哪里 |
|---|---|---|
| `Checkbox` | Standard(方形) | 可以多选:可打回节点、表格行选择、筛选项 |
| `Checkbox indeterminate` | Standard + Indeterminate | "全选"框在部分选中时 |
| `Radio` | Circular(圆形) | 几项里只能选一项 |

## 4 · 状态

| 状态 | Checkbox | Radio |
|---|---|---|
| 未选中 | 1px 边框 #5C5C63 | 同左 |
| 按下 | 边框 #51A2FF | 同左 |
| 选中 | 底色 #006AFF@80% + 白色对勾 | 边框 #006AFF@80% + 中心圆点 #51A2FF |
| 选中后悬停 | 底色 #006AFF | 边框 #51A2FF |
| 半选 | 底色 #006AFF@80% + 白色横线 | — |
| 禁用 | 整体透明度 0.4 | 同左 |

静态示意稿可以用 `className="is-hover"` 或 `"is-pressed"` 固定状态。

## 5 · API

### Checkbox

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` | `boolean` | — | 受控选中 |
| `defaultChecked` | `boolean` | — | 非受控初始值 |
| `indeterminate` | `boolean` | `false` | 半选。只改外观,不改 `checked` 的值 |
| `onChange` | `(e: ChangeEvent<HTMLInputElement>) => void` | — | 用 `e.target.checked` 取新值 |
| `disabled` | `boolean` | `false` | 透明度 0.4,不可点击 |
| `children` | `ReactNode` | — | 选项文字,12px #AAAAAA,与框间距 6 |
| `className` / `style` | | | 作用在外层 `<label>` |

### Radio

`checked`、`defaultChecked`、`onChange`、`disabled`、`children`、`className`、`style` 同上,另加 `name` 和 `value` 用于分组。

其余原生 `<input>` 属性透传。`ref` 指向内部 `<input>`。

## 6 · 尺寸规格

框 14×14(含 1px 边框),Checkbox 圆角 4,Radio 正圆;对勾 8×6,横线 8×2,圆点 6×6。

## 7 · 不要这样用

- 只有一个开关项(开/关)时用 Toggle,不要用单个 Checkbox。
- 选项超过 5 个且只能单选时,改用下拉选择。
