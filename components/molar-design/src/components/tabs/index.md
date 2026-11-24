# Tabs 标签页(下划线型)

在同级的几个视图之间切换,选中项下方有一条蓝色下划线。Figma Tab 组件 `2102:8488` 的 **Outline** 类型。

> Figma Tab 的 **Fill**(药丸型)类型和 Switcher 是同一个东西,请用 [Switcher](../switcher/index.md)。

## 1 · 引入

```tsx
import { Tabs } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Tabs
  items={[
    { key: 'all', label: '全部' },
    { key: 'doing', label: '进行中' },
    { key: 'done', label: '已完成', disabled: true },
  ]}
  activeKey={tab}
  onChange={setTab}
/>
```

Tabs 只负责标签栏,切换后显示哪块内容由你根据 `activeKey` 渲染。

## 3 · Tabs 还是 Switcher

| 组件 | 外观 | 用在哪里 |
|---|---|---|
| `Tabs` | 文字 + 选中下划线,无底色 | 切换页面或面板里的大块内容 |
| `Switcher` | 深色底的分段按钮 | 切换同一块内容的显示方式、筛选条件 |

侧边面板顶部的"节点配置 / 团队配置"用的是另一种样式(14px + 发光蓝条),会在 Side Panel 组件里提供,不要用 Tabs 拼。

## 4 · 状态

| 状态 | 文字颜色 | 下划线 |
|---|---|---|
| 默认 | #8894AE | — |
| 悬停 | #FFFFFF | — |
| 选中 | #FFFFFF | 24×2 渐变 rgba(44,135,255,.8)→#006CFF,居中 |
| 禁用 | #F2F2F2@60%,不可点击 | — |

默认 `animated`,切换时下划线用 0.22s 滑到新位置。

## 5 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `TabItem[]` | — | `{ key: string; label: ReactNode; disabled?: boolean }` |
| `activeKey` | `string` | — | 受控选中项 |
| `defaultActiveKey` | `string` | 第一个可用项 | 非受控初始值 |
| `onChange` | `(key: string) => void` | — | 点击其他标签时触发 |
| `animated` | `boolean` | `true` | 下划线滑动动画;`false` 时直接切换,下划线外观不变 |
| `className` / `style` | | | 作用在外层容器 |

外层带 `role="tablist"`,每个标签带 `role="tab"` 和 `aria-selected`。

## 6 · 尺寸规格

字号 12 / 行高 20,标签间距 16,文字与下划线间距 4。

## 7 · 不要这样用

- 标签超过 6 个时考虑分组或改用侧边导航。
- 不要把 Tabs 当作操作按钮(点了执行某个动作),它只用于切换视图。
