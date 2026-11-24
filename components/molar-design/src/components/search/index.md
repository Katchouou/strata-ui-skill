# Search 搜索框

列表页工具栏里的关键字搜索。Figma Search `2074:9531`。

## 1 · 引入

```tsx
import { Search } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Search value={keyword} onChange={(e) => setKeyword(e.target.value)} onSearch={runSearch} />
<Search variant="fill" placeholder="搜索成员" />
<Search disabled />
```

- 有内容时右侧出现清除按钮,点击后清空并把焦点留在输入框。清除会触发一次 `onChange`(值为 `''`)和 `onClear`。
- 回车触发 `onSearch`。中文输入法选词时的回车不会触发。
- 宽度默认 255,用 `style={{ width }}` 修改。

## 3 · 选哪个 variant

| `variant` | Figma Type | 悬停 | 聚焦 | 用在哪里 |
|---|---|---|---|---|
| `outline`(默认) | Outline | 边框 #51A2FF 50% | 边框 #006AFF 80%,放大镜变 #F2F2F2 | 页面工具栏 |
| `fill` | Fill | 不显示边框;放大镜和占位文字变 #F2F2F2 | 不显示边框;放大镜变 #F2F2F2 | 深色面板里、不需要边框的地方 |

## 4 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'outline' \| 'fill'` | `'outline'` | 见第 3 节 |
| `value` | `string` | — | 受控值 |
| `defaultValue` | `string` | — | 非受控初始值 |
| `onChange` | `(e: ChangeEvent<HTMLInputElement>) => void` | — | 输入和清除时触发 |
| `onSearch` | `(value: string) => void` | — | 回车时触发 |
| `onClear` | `() => void` | — | 点清除按钮后触发 |
| `placeholder` | `string` | `'搜索任务 ID、名称或创建人'` | 占位文字 |
| `disabled` | `boolean` | `false` | 40% 透明度,不可点击 |
| `className` / `style` | | | 作用在外层 255×32 容器 |
| 其他 | `InputHTMLAttributes` | | 透传给内部 `input`,`ref` 也指向 `input` |

## 5 · 尺寸规格

255×32 · 内边距 6×12 · 间距 6 · 底色 #0B0D0E · 圆角 8 · 静止时无可见边框。放大镜 14×14 #8894AE。文字 12/18 #F2F2F2,占位 #8894AE,光标 #B7BEC9。清除按钮 14×14 #AAAAAA。

## 6 · 不要这样用

- 不要放在表单里代替 Input,搜索框只用于筛选列表。
- 不要同时用 `value` 和 `defaultValue`。
