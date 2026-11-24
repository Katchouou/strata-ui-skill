# Toggle 开关

开/关一个设置,切换后立即生效。Figma 组件集 `2148:2291`(开关本体)和 `2113:21790`(带标签)。

## 1 · 引入

```tsx
import { Toggle } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Toggle checked={on} onChange={setOn} />
<Toggle defaultChecked />
<Toggle label="预览" />                         {/* 标签在前 */}
<Toggle label="预览" labelPlacement="after" />  {/* 标签在后 */}
<Toggle label="预览" bordered />                {/* 标题旁的带边框样式 */}
<Toggle disabled />
```

`onChange` 直接拿到新状态 `(checked: boolean) => void`,不是事件对象。

## 3 · 选哪种

| 写法 | Figma | 用在哪里 |
|---|---|---|
| `<Toggle />` | Toggle(2148:2291) | 表格行、表单项里,旁边已经有文字说明 |
| `label` | Toggle with Label(2113:21790) | 需要自带文字,如"预览" |
| `label` + `bordered` | 带边框 Toggle | 放在页面或面板标题旁边,底色 #242628 的小卡片 |

## 4 · 状态

| 状态 | 外观 |
|---|---|
| 关 | 轨道 #5C5C63,滑块在左 |
| 开 | 轨道 #006AFF,滑块右移 12px |
| 禁用 | 整体透明度 0.5,不可点击 |

Figma 带标签版有 Hover 变体,但和默认态外观完全一样,所以没有单独的悬停样式。

## 5 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` | `boolean` | — | 受控开关状态 |
| `defaultChecked` | `boolean` | `false` | 非受控初始值 |
| `onChange` | `(checked: boolean) => void` | — | 切换时触发,参数是新状态 |
| `disabled` | `boolean` | `false` | 透明度 0.5 |
| `label` | `ReactNode` | — | 开关旁边的文字,12px #F2F2F2,间距 8 |
| `labelPlacement` | `'before' \| 'after'` | `'before'` | 文字在开关前面还是后面 |
| `bordered` | `boolean` | `false` | 加 #242628 底色、圆角 8 的外框(需要配合 `label`) |
| `className` / `style` | | | 作用在最外层元素 |

其余原生 `<input type="checkbox">` 属性透传(如 `name`、`aria-label`)。`ref` 指向内部 `<input>`,它带有 `role="switch"`。

## 6 · 尺寸规格

轨道 28×16 全圆角,内边距 2;滑块 12×12 #F2F2F2;带边框版高 32,内边距 6×12,文字与开关间距 10。

## 7 · 不要这样用

- 需要点"保存"才生效的选项用 Checkbox,Toggle 表示立即生效。
- 没有 `label` 时要给 `aria-label`,否则读屏软件不知道它控制什么。
