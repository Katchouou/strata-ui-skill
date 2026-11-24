# Header 顶部导航

页面最上方的浮动卡片:左边 Logo + 分隔线 + 顶部标签,右边放图标按钮和头像。Figma Header `2103:10080`。

本目录导出两个组件:

| 组件 | 是什么 |
|---|---|
| `Header` | 顶部导航栏本身 |
| `Avatar` | 右侧 28×28 圆形头像 |

## 1 · 引入

```tsx
import { Header, Avatar, IconButton, SettingsIcon, BellIcon } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Header
  items={[
    { key: 'workbench', label: '工作台' },
    { key: 'tasks', label: '任务中心' },
    { key: 'team', label: '团队中心' },
  ]}
  activeKey={page}
  onChange={setPage}
  extra={
    <>
      <IconButton variant="default" icon={<SettingsIcon />} aria-label="设置" style={{ color: '#979797' }} />
      <IconButton variant="default" icon={<BellIcon />} aria-label="通知" />
      <Avatar src={user.avatar} alt={user.name} />
    </>
  }
/>
```

Header 只负责标签栏,切换后显示哪个页面由你根据 `activeKey` 决定。点击标签直接切换,蓝条不滑动。

不传 `items` 时只显示 Logo,分隔线也一起隐藏。

## 3 · 顶部标签状态

| 状态 | 文字颜色 | 蓝条 |
|---|---|---|
| 默认 | #8894AE | — |
| 悬停 | #F2F2F2 | — |
| 选中 | #FFFFFF | 24×2 渐变 rgba(44,134,254,.8)→#006CFF,带 6px 发光,底部居中 |
| 禁用 | #F2F2F2@60%,不可点击 | — |

## 4 · API

### Header

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `HeaderItem[]` | — | `{ key: string; label: ReactNode; disabled?: boolean }` |
| `activeKey` | `string` | — | 受控选中项 |
| `defaultActiveKey` | `string` | 第一个可用项 | 非受控初始值 |
| `onChange` | `(key: string) => void` | — | 点击其他标签时触发 |
| `logo` | `ReactNode` | Molar 图标 + 字标 | 左侧 Logo |
| `extra` | `ReactNode` | — | 右侧内容,间距 8 |
| `className` / `style` | | | 作用在外层 `<header>`,宽度用 `style` 设 |

标签栏带 `role="tablist"`,每个标签带 `role="tab"` 和 `aria-selected`。

### Avatar

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `src` | `string` | — | 头像图片;不传时显示 #2D3036 空圆 |
| `alt` | `string` | `''` | 图片替代文字 |
| `children` | `ReactNode` | — | 无图片时圆内的内容,如姓名首字 |

## 5 · 尺寸规格

- 栏:高 52 · 内边距 12×20 · 底色 #17191A · 圆角 16。
- 左侧:Logo / 分隔线 / 标签间距 16。Logo 图标 24×24,字标高 10,两者间距 8。分隔线 1×12 #6C6C6C。
- 顶部标签:高 32 · 内边距 6×12 · 圆角 8 · 字号 14/20,标签间距 8。
- 右侧:间距 8。图标按钮 24×24;头像 28×28,0.5px 描边 #3C4249@53%。

## 6 · 不要这样用

- 顶部标签用于切换一级页面,不要超过 5 个;二级页面放进左侧 Navigation。
- 不要把 Header 的标签换成 `Tabs`,两者字号和选中样式不同。
- 右侧图标按钮用 `IconButton variant="default"`,不要用 `Button`。
