# Field 表单项

给表单控件加标签、必填星号、提示图标、报错和说明文字。Figma 组件集 `2312:9835`(Form)。

## 1 · 引入

```tsx
import { Field, Input } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Field label="节点名称" required>
  <Input placeholder="请输入" />
</Field>

<Field label="节点名称" required description={<span style={{color: 'var(--molar-system-status-error)'}}>最多20字，禁止空格</span>}>
  <Input placeholder="请输入" status="error" />
</Field>

<Field label="账号" type="login">
  <Input placeholder="请输入账号" />   {/* 自动变成 Fill 样式 */}
</Field>

<Field label="必填" layout="horizontal">
  <Toggle />
</Field>
```

Field 可以包 Input、Textarea、Checkbox、Toggle 等任意控件。点击标签会聚焦到里面的控件(Field 自动生成 id 并传给子控件)。

## 3 · 选哪个 type

| type | Figma Type | 标签颜色 | 里面的 Input | 用在哪里 |
|---|---|---|---|---|
| `regular` | Regular | #AAAAAA | Outline | 默认,设置页、配置面板等普通表单 |
| `login` | Log in | #F2F2F2 | 自动变成 Fill,文字 12px,占位字 #AAAAAA | 登录、注册页 |

在 `login` 里给 Input 显式写 `variant`,以写的为准。

## 4 · 布局

- `vertical`(默认):标签在上,控件在下,间距 8。
- `horizontal`:标签在左(固定宽 96),控件在右,间距 12;报错和说明文字跟在控件下面。

## 5 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 标签文字,14px |
| `required` | `boolean` | `false` | 标签后加红色 `*`(#D44D64) |
| `tooltip` | `boolean \| string` | `false` | 标签后加提示图标;传字符串时作为鼠标悬停提示 |
| `error` | `ReactNode` | — | 控件下方红色报错文字(10px)。不会自动把 Input 变红；历史下方错误行能力，新页面按下方规则选择；外观使用 `status="error"` |
| `description` | `ReactNode` | — | 控件下方灰色说明文字(10px,#5C5C63) |
| `layout` | `'vertical' \| 'horizontal'` | `'vertical'` | 标签在上 / 在左 |
| `type` | `'regular' \| 'login'` | `'regular'` | 见第 3 节 |
| `htmlFor` | `string` | 自动生成 | 标签关联的控件 id。不传时自动生成并传给子控件 |
| `children` | `ReactNode` | — | 表单控件 |

其余 `<div>` 属性透传到外层。

## 6 · 不要这样用

- 不要在 Field 外面再自己写一个标签,也不要把多个控件塞进同一个 Field;一个 Field 对应一个控件。
- 新页面不再要求同时写 Field.error 与 Input.status。按 [已批准错误展示](../../../references/audit/input-state-rules.md)：相关常驻提示原文标红，无关提示原色；无提示空缺值只红描边，内容错误用真实 Tooltip。均不新增下方错误行，输入文字/占位文字保持原色。
