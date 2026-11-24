# ActionBar 批量操作栏

表格勾选了多行后出现的浮动操作栏:左侧显示已选数量,中间是批量操作按钮,右侧 ✕ 取消选择。Figma Action bar `2125:1016`。

## 1 · 引入

```tsx
import { ActionBar } from '@molar/design-system';
```

## 2 · 用法

```tsx
{selectedKeys.length > 0 && (
  <ActionBar
    count={selectedKeys.length}
    actions={[
      { key: 'team', label: '分配团队', onClick: assignTeam },
      { key: 'export', label: '导出', onClick: exportRows },
    ]}
    onClose={() => setSelectedKeys([])}
  />
)}
```

ActionBar 只画操作栏本身,不决定位置。通常放在表格底部居中,由页面自己定位,例如:

```tsx
<div style={{ position: 'sticky', bottom: 24, display: 'flex', justifyContent: 'center' }}>
  <ActionBar … />
</div>
```

## 3 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `count` | `number` | — | 已选数量,显示为"{count} 条已选" |
| `countText` | `ReactNode` | — | 替换默认的数量文字 |
| `actions` | `ActionBarAction[]` | `[]` | `{ key, label, onClick?, disabled? }`,每个渲染成 Small Outline Button |
| `onClose` | `() => void` | — | 点 ✕ 时触发,通常清空选择;不传则不显示 ✕ |
| `className` / `style` | | | 作用在外层容器 |

操作按钮的悬停、按下、禁用状态与 [Button](../button/index.md) `variant="outline" size="small"` 完全一致。

## 4 · 尺寸规格

内边距 6×12 · 间距 4 · 底色 #242628 · 圆角 8 · 阴影 0 4 8.3 rgba(49,53,62,.2) · 数量文字 12/500 #51A2FF(无底色)· ✕ 12×12 #AAAAAA。

## 5 · 不要这样用

- 没有选中任何行时不要显示 ActionBar。
- 操作按钮不超过 4 个;更多操作收进一个"更多"下拉。
- 删除等危险操作点击后先弹 [Dialog](../dialog/index.md) 确认。
