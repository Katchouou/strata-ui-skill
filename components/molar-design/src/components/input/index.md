# Input 输入框 / Textarea 多行输入

单行文字输入。Figma 组件页 `2061:4891`(Type × Size × State,共 28 个变体)。

## 1 · 引入

```tsx
import { Input, Textarea } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Input placeholder="请输入" />
<Input variant="fill" size="small" placeholder="请输入" />
<Input prefix={<CircleIcon />} suffix={<ChevronDownIcon />} placeholder="请选择" />
<Input allowClear defaultValue="已填写内容" />
<Input status="error" value={v} onChange={(e) => setV(e.target.value)} />
<Input disabled placeholder="请输入" />
<Textarea rows={3} placeholder="多行输入" />
```

带标签、必填、报错文字时,把 Input 放进 [Field](../field/index.md)。

## 3 · 选哪个 variant

| variant | Figma Type | 外观 | 用在哪里 |
|---|---|---|---|
| `outline` | Outline | 底 #101112 + 1px 边框,状态靠边框颜色表现 | 默认,大多数表单 |
| `fill` | Fill | 底 #242628,正常无边框,hover/聚焦时底色叠一层 10% 高亮；错误时红描边 | 登录页;深色卡片里的输入框 |

放在 `<Field type="login">` 里时,不写 `variant` 会自动变成 `fill`。

## 4 · 状态

| 状态 | 怎么触发 | Outline | Fill |
|---|---|---|---|
| 默认 | — | 边框 #242628,占位字 #5C5C63 | 无边框,占位字 #AAAAAA |
| 悬停 | `:hover` | 边框 #51A2FF@50% | 底色叠加高亮 |
| 聚焦 / 输入中 | `:focus-within` | 边框 #006AFF@80%,后缀图标变亮 | 底色叠加高亮 |
| 报错 | `status="error"` | 仅边框 #D44D64，文字/占位字保持原色 | 仅边框 #D44D64，文字/占位字保持原色 |
| 禁用 | `disabled` | 整体透明度 0.4 | 同左 |

`allowClear` 时,输入框有内容会显示圆形清除按钮并隐藏 `suffix`;点击后清空、重新聚焦,并依次触发 `onChange`(值为 `''`)和 `onClear`。

静态示意稿可以用 `className="is-hover"`、`"is-active"` 或 `"is-focus"` 固定某个状态。

## 5 · API

### Input

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'outline' \| 'fill'` | `'outline'`(在 `Field type="login"` 里为 `'fill'`) | 样式,对应 Figma Type |
| `size` | `'large' \| 'small'` | `'large'` | 高 32 / 字号 14;高 24 / 字号 12 |
| `status` | `'default' \| 'error'` | `'default'` | 报错样式。Field 的 `error` 不会自动设置它 |
| `prefix` | `ReactNode` | — | 前置图标,14×14,颜色 #AAAAAA |
| `suffix` | `ReactNode` | — | 后置图标,14×14,颜色 #5C5C63,聚焦时 #F2F2F2 |
| `allowClear` | `boolean` | `false` | 有内容时显示清除按钮(替换 `suffix`) |
| `value` | `string` | — | 受控值 |
| `defaultValue` | `string` | — | 非受控初始值 |
| `onChange` | `(e: ChangeEvent<HTMLInputElement>) => void` | — | 输入和清除时触发 |
| `onClear` | `() => void` | — | 点击清除按钮后触发 |
| `disabled` | `boolean` | `false` | 整体透明度 0.4 |
| `className` / `style` | | | 作用在外层框上(可用 `style={{ width: 400 }}` 定宽) |

其余原生 `<input>` 属性(`placeholder`、`maxLength`、`name`、`type`、`onBlur` 等)透传给内部 input。`ref` 指向内部 `<input>`。

### Textarea

原生 `<textarea>` 的全部属性,默认 `rows={3}`。只有 Outline 样式。`ref` 指向 `<textarea>`。

## 6 · 尺寸规格

| | large | small |
|---|---|---|
| 高度 | 32 | 24 |
| 字号 / 行高 | 14 / 20 | 12 / 18 |
| 内边距 | 6 × 12 | 6 × 12 |
| 图标与文字间距 | 6 | 6 |
| 圆角 | 8 | 8 |
| 宽度 | 默认撑满父容器,最小 80,最大 800 | 同左 |

## 7 · 不要这样用

- 错误展示按 [已批准规则](../../../references/audit/input-state-rules.md)：常驻提示与错误相关则提示标红，无关则提示原色；无提示仅空缺值只红描边；无提示的内容错误用 Tooltip，不新增下方错误行。输入文字和占位文字均不染红。
- 不要用 `style` 改颜色或边框,需要新样式先在 Figma 补变体。
- 下拉选择不要用 Input 加箭头来假装,用 Select 组件(后续批次提供)。
