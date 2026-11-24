# Pagination 分页

在多页数据之间翻页。有两种类型:表格下方的默认分页,和工具内的帧数条。Figma Pagination `2200:40685`,帧数条来自工具内样例 `2878:53162`。

## 1 · 引入

```tsx
import { Pagination } from '@molar/design-system';
```

## 2 · 用法

表格分页:

```tsx
<Pagination total={320} pageSize={10} current={page} onChange={setPage} />
```

工具内帧数条:

```tsx
<Pagination type="frames" pageCount={frameCount} current={frame} onChange={setFrame} />
// 左右箭头翻一屏 32 帧,点数字才会触发 onChange
```

## 3 · 选哪种

| `type` | 高 | 页码 | 跳页输入框 | 用在哪里 |
|---|---|---|---|---|
| `default`(默认) | 32 | 24×24,14px,一次显示 10 个 | 有(可用 `showJumper={false}` 关掉) | 表格、列表 |
| `frames` | 24 | 18×18,10px,所有帧都列出,横向滚动 | 无 | 标注工具里查看第几帧 |

默认分页一次显示 10 个页码,没有省略号。左右箭头翻到上 10 个 / 下 10 个页码,**不切换当前页**;点数字或用跳页框才切换页(触发 `onChange`):

```
‹ [1] 2 3 4 5 6 7 8 9 10 ›       当前第 1 页,‹ 变灰
‹ 11 12 13 14 15 16 17 18 19 20 › 点 › 后,当前页仍是第 1 页
‹ 31 32 ›                         最后一组(共 32 页),› 变灰
```

切换到不在当前组里的页时(跳页框、父组件改 `current`),自动显示该页所在的组。不超过 10 页时全部页码都显示,两个箭头都是灰的。

跳页框只能输入数字,回车跳转,超出范围时跳到第一页或最后一页。

帧数条一屏显示 `visibleCount` 帧(默认 32),其余横向滚动(触控板左右滑、鼠标滚轮都可以)。左右箭头翻一屏(第 1–32 帧 → 第 33–64 帧),不切换当前帧;点数字才切换帧。滚到头或尾时对应箭头变灰。容器比 32 帧窄时,一屏帧数按实际宽度算。当前帧在屏外变化时(如播放),帧数条跳到包含它的那一屏。

## 4 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `type` | `'default' \| 'frames'` | `'default'` | 见第 3 节 |
| `total` | `number` | `0` | 数据总条数;页数 = ceil(total / pageSize) |
| `pageSize` | `number` | `10` | 每页条数 |
| `pageCount` | `number` | — | 直接指定页数(如帧数),优先于 `total` |
| `current` | `number` | — | 受控当前页,从 1 开始 |
| `defaultCurrent` | `number` | `1` | 非受控初始页 |
| `onChange` | `(page: number) => void` | — | 页码变化时触发 |
| `showJumper` | `boolean` | `true` | 是否显示跳页输入框,仅 `default` 有效 |
| `visibleCount` | `number` | `32` | 帧数条一屏显示的帧数,箭头按屏翻,仅 `frames` 有效 |
| `disabled` | `boolean` | `false` | 全部不可点击 |
| `className` / `style` | | | 作用在外层容器 |

## 5 · 尺寸规格

**default**:高 32 · 内边距 4 · 间距 8 · 底色 #0B0D0E · 圆角 8。箭头按钮 24×24,箭头 16×16 #8894AE(1px 描边),没有上 10 个 / 下 10 个页码时 40% 透明。页码 24×24 圆角 8,未选 #8894AE,选中底色 rgba(100,107,120,.2) + 文字 #F2F2F2,悬停底色 rgba(100,107,120,.1)。跳页框 80×24,底色 #17191A,圆角 8,"请输入" 12/#AAAAAA + 14px 下拉箭头。

**frames**:高 24 · 内边距 3 · 间距 6 · 圆角 6。页码 18×18 圆角 6,字号 10/行高 14,箭头 12×12。颜色与 default 相同。

## 6 · 不要这样用

- 只有 1 页时可以不显示分页。
- 帧数条不要加跳页框。
