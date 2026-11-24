# Navigation 左侧导航

页面左侧的浮动菜单卡片,可在展开(162 宽,图标 + 文字)和收起(64 宽,只有图标)之间切换。Figma Left-Nav items。

## 1 · 引入

```tsx
import { Navigation, NavDataIcon, NavStatsIcon, NavMembersIcon } from '@molar/design-system';
```

## 2 · 用法

```tsx
<Navigation
  items={[
    { key: 'data', icon: <NavDataIcon />, label: '数据条目' },
    { key: 'stats', icon: <NavStatsIcon />, label: '任务统计' },
    { key: 'members', icon: <NavMembersIcon />, label: '成员配置' },
  ]}
  activeKey={menu}
  onChange={setMenu}
  style={{ height: 796 }}
/>
```

- 点击菜单项直接切换,蓝条不滑动。切换后显示哪块内容由你根据 `activeKey` 决定。
- 底部按钮切换展开 / 收起。只想记住状态时用 `defaultCollapsed`;需要和别处同步时用 `collapsed` + `onCollapsedChange`。
- 收起后悬停菜单图标,右侧会出现 Tooltip 显示菜单名,宽度随文字。
- 卡片高度不固定,用 `style={{ height }}` 或放进 flex 布局里拉伸。菜单在上,收起按钮贴底。

## 3 · 菜单项状态

| 状态 | 文字 / 图标颜色 | 其他 |
|---|---|---|
| 默认 | #8894AE | 无底色 |
| 悬停 | #FFFFFF | 无底色 |
| 选中 | #FFFFFF | 左侧 2×24 蓝条,渐变 rgba(44,134,254,.8)→#006CFF,4px 发光 |

收起按钮:默认 #8894AE,悬停 #FFFFFF。展开时靠右,收起时居中。

## 4 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `NavigationItem[]` | 必填 | `{ key: string; icon: ReactNode; label: ReactNode }` |
| `activeKey` | `string` | — | 受控选中项 |
| `defaultActiveKey` | `string` | 第一项 | 非受控初始值 |
| `onChange` | `(key: string) => void` | — | 点击其他菜单项时触发 |
| `collapsed` | `boolean` | — | 受控收起状态 |
| `defaultCollapsed` | `boolean` | `false` | 非受控初始收起状态 |
| `onCollapsedChange` | `(collapsed: boolean) => void` | — | 点击底部按钮时触发 |
| `className` / `style` | | | 作用在外层 `<aside>` |

选中项带 `aria-current="page"`。收起时菜单项的 `aria-label` 是菜单名(`label` 为字符串时)。

菜单图标:`NavDataIcon` 数据条目 · `NavStatsIcon` 任务统计 · `NavMembersIcon` 成员配置 · `NavWorkflowIcon` 工作流 · `NavImportIcon` 导入导出 · `NavSettingsIcon` 任务设置。

## 5 · 尺寸规格

- 卡片:展开宽 162 / 收起宽 64 · 内边距 12 12 8 · 底色 #17191A · 圆角 16。
- 菜单项:高 36 · 内边距 8×12 · 圆角 8 · 字号 14/20 · 图标 16×16,图标与文字间距 8,菜单项间距 4。展开时宽 138(占满),收起时 40×36 图标居中。
- 收起按钮:高 36,图标 16×16。

## 6 · 不要这样用

- 菜单项不要超过 8 个;更多入口考虑分组或放到 Header 顶部标签。
- 每项都要有图标,收起后只剩图标可以识别。
- 不要给菜单项加悬停底色,Figma 规定悬停只变文字颜色。
