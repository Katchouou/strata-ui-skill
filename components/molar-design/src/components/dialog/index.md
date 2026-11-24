# Dialog 对话框

需要用户确认或处理一件事时,在页面上方弹出的模态窗口。Figma Dialog `2125:2019`。

## 1 · 引入

```tsx
import { Dialog } from '@molar/design-system';
```

## 2 · 用法

```tsx
const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>离开</Button>

<Dialog
  open={open}
  onClose={() => setOpen(false)}
  status="warning"
  title="确认离开当前页面？"
  cancelText="留在此页"
  okText="离开"
  onOk={leave}
>
  当前页面有未保存的修改，直接离开将丢失这些更改。
</Dialog>
```

内容面板型(`size="large"`),内容放在 #17191A 面板里:

```tsx
<Dialog open={open} onClose={close} size="large" title="分配团队" subtitle="仅显示当前任务可用团队" onOk={save}>
  <TeamList />
</Dialog>
```

自定义底部按钮,或传 `footer={null}` 不要底部:

```tsx
<Dialog open={open} onClose={close} title="导出" footer={<Button variant="primary" onClick={exportAll}>导出全部</Button>}>
  …
</Dialog>
```

按钮旁的「分享此任务」(Figma `1710:64578`)：使用公开的 `ShareDropdown`。自带 Large 外壳（480px）、小标题和分隔线；宽屏保持 480px，窄屏沿用 Dialog 的视口限宽。不要另套 `Dropdown`。团队、权限与链接由页面提供；成功复制后调用 `close()`，失败时保留面板并提示。

```tsx
<ShareDropdown team={teamName} note={shareNote} options={permissions} permission={permission}
  onPermissionChange={setPermission} onCopyLink={handleCopyLink}>
  <IconButton icon={<ShareIcon />} aria-label="分享" />
</ShareDropdown>
```

弹窗里的输入框、Select 等框类控件默认撑满内容区宽度(Figma 里是 FILL),不用写宽度;只有设计里固定宽度时才传 `style={{ width }}`。

## 3 · 选哪种

新建任务、编辑等多字段表单显式使用 `size="large"`；仅提示、提醒或二次确认使用 `size="small"`。主按钮本身不决定弹窗变体。

| `size` | Figma | 宽 | 内容区 | 用在哪里 |
|---|---|---|---|---|
| `small`(默认) | Dialog Small | 560 | 14px 文字,上下内边距 32 | 二次确认、提示 |
| `large` | Dialog Large | 480 | #17191A 圆角面板,最小高 220 | 选择团队、成员列表等需要放内容的场景 |

`titleSize` 对应 Figma 的标题组件(Component 21):`large`(默认)16/24 加粗 600,`small` 12/18 常规,用在「分享此任务」这类点按钮打开的面板上。

`status` 在标题前加 20×20 状态图标(Figma Status 组件):`warning` #FFA314、`error` #D44D64、`success` #51A2FF。危险操作(删除、移出)用 `error`,离开未保存页面用 `warning`。

**分隔线默认隐藏。** 在屏幕中间弹出的对话框,`small` 和 `large`(包括带内容面板的)都**不显示**标题下、按钮上的两条分隔线,不要因为内容是面板就加 `showDividers`。

只有个别特殊情况才打开 `showDividers`:对话框尺寸改变、作为点按钮 / 下拉打开的面板使用时,例如"分享此任务"面板(Figma `1710:64578` / `2991:58405`,配合 `titleSize="small"`)。分隔线 1px #323638,左右各缩进 20。

**弹窗里的下拉自动用深色菜单。** 弹窗里放的 `Select` / `Dropdown`,弹出的菜单默认是深色 Regular(#0B0D0E,Figma `3143:6997`),和 #242628 的弹窗区分开,不用手动传 `dark`。详见 [Dropdown](../dropdown/index.md) 第 3 节。

## 4 · 关闭方式

| 操作 | 是否关闭 | 控制 |
|---|---|---|
| 点右上角 ✕ | 关闭 | 触发 `onClose` |
| 点默认底部的取消按钮 | 关闭 | 触发 `onClose` |
| 按 Esc | 关闭 | `closeOnEsc`,默认 `true` |
| 点遮罩 | **不关闭** | `maskClosable`,默认 `false`,防止误触丢失内容 |

打开后页面不能滚动,键盘焦点移进弹窗,Tab 只在弹窗内循环;关闭后焦点回到打开它的按钮。

## 5 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 是否显示 |
| `onClose` | `() => void` | — | ✕ / 取消 / Esc 时触发,在这里把 `open` 设为 `false` |
| `title` | `ReactNode` | — | 标题 |
| `titleSize` | `'large' \| 'small'` | `'large'` | 标题大小:16/600 或 12/400 |
| `subtitle` | `ReactNode` | — | 标题下方 12px 灰色说明 |
| `status` | `'warning' \| 'error' \| 'success'` | — | 标题前的状态图标 |
| `size` | `'small' \| 'large'` | `'small'` | 见第 3 节 |
| `showDividers` | `boolean` | `false` | 显示标题下、按钮上的分隔线。居中对话框不要用,仅限点按钮 / 下拉打开的特殊尺寸面板 |
| `footer` | `ReactNode \| null` | 取消 + 确定 | 自定义底部;`null` 不显示底部 |
| `okText` | `ReactNode` | `'确定'` | 默认底部主按钮文字 |
| `cancelText` | `ReactNode` | `'取消'` | 默认底部次按钮文字 |
| `onOk` | `() => void` | — | 默认底部主按钮点击 |
| `closeOnEsc` | `boolean` | `true` | |
| `maskClosable` | `boolean` | `false` | |
| `children` | `ReactNode` | — | 内容 |
| `className` / `style` | | | 作用在弹窗卡片上 |

## 6 · 尺寸规格

卡片底色 #242628 · 圆角 8 · 阴影 0 8 8.3 rgba(16,17,18,.22) · 遮罩 rgba(0,0,0,.5)。
标题区内边距:Small 20/20/12/20,Large 20/20/8/20(Figma 2161:24537);图标与标题间距 12,✕ 16×16 #F2F2F2。底部内边距 12/20/20,按钮右对齐,间距 12。Small 总高 204(标题 56 + 内容 84 + 底部 64);Large 总高 382(标题 74 + 内容 244 + 底部 64)。分享此任务 480 × 218 左右(标题 46 + 分隔线 + 内容 + 分隔线 + 底部 56)。

## 7 · 不要这样用

- 不要用 Dialog 展示操作结果("保存成功"),用 [toast](../toast/index.md)。
- 不要在弹窗里再弹弹窗。
- 居中对话框不要加 `showDividers`,`size="large"` 也一样。
- 底部最多两个按钮,主按钮放右边。
