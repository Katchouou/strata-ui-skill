# SidePanel 侧边面板

页面或工具旁边的配置面板。分 3 种外壳,里面用专用小件 + 现有表单组件(Field · Input · Search · Checkbox · Toggle · Button · Switcher)拼。Figma:工作流 2893:57274 / 2893:57832 · 工具内 2878:52971 · 工具配置 2882:54631。

## 1 · 引入

```tsx
import {
  SidePanel,
  // 工作流
  SidePanelTitleRow, SidePanelCheckGroup, SidePanelTeam, SidePanelDivider,
  // 工具内
  SidePanelToolbar, SidePanelList, SidePanelLabel, SidePanelNodeGroup, SidePanelNodeItem,
  // 工具配置
  SidePanelToggle, SidePanelExpand, SidePanelExpandItem, SidePanelOption, SidePanelAdd,
} from '@molar/design-system';
```

## 2 · 选哪种外壳

| `kind` | 用在哪 | 尺寸 / 底色 | 顶部 |
|---|---|---|---|
| `workflow`(默认) | 工作流节点旁 | 250 宽 · #101112 · 圆角 16 | `tabs` 标签(14px,选中下方蓝色发光条) |
| `tool` | 标注工具内 | 276 宽 · #17191A · 1px #242628 描边 | 无,第一个子元素放 `SidePanelToolbar` |
| `config` | 工具配置 | 280 宽 · #17191A · 1px #242628 描边 | `title` 标题(14px) |

高度不固定,用 `style={{ height }}` 给(Figma:工作流 780 · 工具内 860 · 工具配置 796)。

### 小件归属

| 外壳 | 小件 | 是什么 |
|---|---|---|
| workflow | `SidePanelTitleRow` | 12px 标题 + 右侧操作(快捷通过 + 添加团队) |
| workflow | `SidePanelCheckGroup` | 标题 + 一排 Checkbox(可打回至) |
| workflow | `SidePanelTeam` | 圆头像 + 团队名 + 减号按钮 |
| 通用 | `SidePanelDivider` | 1px #242628 分隔线 |
| tool | `SidePanelToolbar` | 左 Switcher(标注 / 修订)+ 右 16×16 图标按钮 |
| tool | `SidePanelList` / `SidePanelLabel` | 帧标签列表 / 一行帧标签(#1 标签名称 · 第n帧) |
| tool | `SidePanelNodeGroup` / `SidePanelNodeItem` | 底部节点组卡片 / 组内一项(带判错原因) |
| config | `SidePanelToggle` | 文字 + Toggle 一行(必填) |
| config | `SidePanelExpand` / `SidePanelExpandItem` | 可折叠问题卡片 / 卡片内一项(问题、问题类型、选项) |
| config | `SidePanelOption` | 选项卡片(选项1 ×、输入框、添加子问题) |
| config | `SidePanelAdd` | 带加号的一行(新增问题) |

## 3 · 用法

### 工作流

```tsx
<SidePanel
  tabs={[{ key: 'node', label: '节点配置' }, { key: 'team', label: '团队配置' }]}
  activeKey={tab}
  onChange={setTab}
  footer={tab === 'team' ? (
    <Button variant="secondary" onClick={removeAll}>
      <span style={{ color: '#D44D64' }}>全部删除</span>
    </Button>
  ) : undefined}
  style={{ height: 780 }}
>
  {tab === 'node' ? (
    <>
      <Field label="节点名称"><Input defaultValue="标注" /></Field>
      <SidePanelCheckGroup label="可打回至">
        <Checkbox defaultChecked>标注</Checkbox>
        <Checkbox>标注内审</Checkbox>
        <Checkbox>审核</Checkbox>
      </SidePanelCheckGroup>
      <SidePanelDivider />
      <SidePanelTitleRow
        title="快捷通过"
        extra={<Button variant="brandText" icon={<AddIcon />}>添加团队</Button>}
      />
    </>
  ) : (
    <>
      <SidePanelTitleRow
        title={`已添加团队（${teams.length}/60）`}
        extra={<Button variant="ghost" size="small" iconOnly icon={<PlusSmallIcon />} aria-label="添加团队" />}
      />
      <Search placeholder="搜索团队" style={{ width: '100%' }} />
      {teams.map((t, i) => <SidePanelTeam key={t.id} name={t.name} onRemove={() => remove(i)} />)}
    </>
  )}
</SidePanel>
```

- 标签点击直接切换,蓝条不滑动。面板只管标签,下面显示什么由你根据 `activeKey` 决定。
- 标题行的加号用 `size="small"`(24×24),和下面团队行的减号按钮一样大,两者右边对齐。
- `footer` 贴在面板底部,需要给面板高度。

### 工具内

```tsx
<SidePanel kind="tool" style={{ height: 860 }}>
  <SidePanelToolbar
    options={['标注', '修订']}
    value={mode}
    onChange={setMode}
    actions={[
      { key: 'sort', icon: <ListSortIcon />, label: '列表' },
      { key: 'tune', icon: <TuningIcon />, label: '调节' },
      { key: 'filter', icon: <FunnelOutlineIcon />, label: '筛选' },
      { key: 'more', icon: <DotsIcon />, label: '更多' },
    ]}
  />
  {mode === '标注' ? (
    <SidePanelList>
      {labels.map((l) => (
        <SidePanelLabel
          key={l.id}
          index={l.no}
          name={l.name}
          frame={`第${l.frame}帧`}
          status={l.status} // 'none' 未标注 · 'partial' 标注一半 · 'done' 标注完成
          onLock={() => lock(l.id)}
          onHide={() => hide(l.id)}
          onDelete={() => remove(l.id)}
        />
      ))}
    </SidePanelList>
  ) : (
    <SidePanelNodeGroup caption="节点：整数团队123验收" title="标签/组">
      <SidePanelNodeItem index={1} name="标签名称" frame="第n帧" reason="判错原因：场景判断需要修订" />
    </SidePanelNodeGroup>
  )}
</SidePanel>
```

- 标注 / 修订两个 Tab 下面放的东西不同:标注放 `SidePanelList` 帧标签列表,修订放 `SidePanelNodeGroup` 节点组卡片。根据 Switcher 的 `value` 自己切换。
- 帧标签行默认只显示「#1 标签名称 · 第n帧 · 圆圈」。鼠标移到这一行的**最右侧**(按钮出现的那 72px)时,锁定 / 隐藏 / 删除按钮才滑出,标签框同时缩窄,「第n帧」文字淡出;鼠标移回左边或离开这一行时收回(0.3 秒)。系统开了「减少动态效果」时直接切换。只显示传了回调的按钮,都不传就不出现。
- 要固定显示悬停态(比如做截图对照),给 `SidePanelLabel` 传 `className="is-hover"`。
- 修订 Tab 的节点组每一项悬停时底色从 #17191A 变成 #242628。

### 工具配置

```tsx
<SidePanel kind="config" title="组件设置" style={{ height: 796 }}>
  <Field label="名称"><Input placeholder="请输入" /></Field>
  <SidePanelDivider />
  <SidePanelToggle label="必填" defaultChecked />
  {flatQuestions.map((q) => (
    <SidePanelExpand key={q.id} title={`Q${q.no} 未命名问题`} onDelete={() => removeQuestion(q.id)}>
      <SidePanelExpandItem label="问题">
        <Input variant="fill" placeholder="请输入" />
      </SidePanelExpandItem>
      <SidePanelExpandItem label="问题类型">
        <Dropdown
          matchWidth
          menu={{ items: [{ key: '单选', label: '单选' }, { key: '多选', label: '多选' }], onItemClick: (k) => setType(String(k)) }}
        >
          <Input variant="fill" readOnly value={type} suffix={<ArrowDownIcon />} />
        </Dropdown>
      </SidePanelExpandItem>
      <SidePanelExpandItem
        label="选项"
        extra={<Button variant="ghost" size="medium" icon={<PlusSmallIcon />}>新增选项</Button>}
      >
        <SidePanelOption name="选项1" onRemove={removeOption} onAddChild={() => addChild(q.id)}>
          <Input variant="fill" placeholder="请输入" />
        </SidePanelOption>
      </SidePanelExpandItem>
    </SidePanelExpand>
  ))}
  <SidePanelAdd onAdd={addQuestion} />
</SidePanel>
```

- 问题标题按编号写成「Q1 未命名问题」。「新增问题」在最后加一个同级问题(Q2、Q3…);选项里的「添加子问题」在这个问题下面加一个子问题(Q1.1、Q1.2…),子问题紧跟在父问题后面显示。删掉一个问题时它的子问题一起删,后面的编号顺延。编号由你的数据算出来传进 `title`,组件不管编号;上面的 `flatQuestions` 是把问题树按「父问题、它的子问题、下一个问题」展开后的列表,每项带编号 `no`(写法见 playground 的 `numbered()`)。
- `SidePanelExpand` 点标题行(或 Tab 聚焦后按 Enter / 空格)展开 / 收起,默认展开。悬停标题行时出现删除按钮,点删除不会触发展开收起。
- 卡片里的 `Input variant="fill"` 底色会自动跟卡片配好(问题卡片 #17191A、选项卡片 #242628),不用自己改。
- 问题类型:只读的 fill Input 套一层 `Dropdown matchWidth`,菜单用默认的 Regular(`mode` 不传,无勾选标记),宽度和输入框一样。点开时右侧箭头朝上。点框里任何位置(文字、空白、右侧箭头)都能打开,再点一次收起;点外面、按 Esc、选中一项也会收起。输入框只读,键盘 Enter / 空格打开需要自己加 `onKeyDown`(playground 的写法可参考)。
- 选项卡片的 × 是小号 Subtle Grey 图标按钮:默认 #AAAAAA 无底色,悬停灰底 + #F2F2F2。

## 4 · 状态

| 部件 | 默认 | 悬停 |
|---|---|---|
| 工作流标签 | 未选中 #8894AE · 选中 #FFFFFF,下方 24×2 蓝色发光条 | — |
| 工具栏图标按钮 | #F2F2F2 | #FFFFFF |
| 帧标签行按钮(锁 / 眼 / 删) | 隐藏;鼠标移到行最右侧时滑出(0.3 秒),#AAAAAA 无底色 | 灰底 + 图标变亮;删除图标变红 #D44D64 |
| 节点组每一项(修订) | #17191A | #242628 |

### 帧标签的标注状态(`status`)

| 值 | 含义 | 图标(20×20 框,图形 12×12) |
|---|---|---|
| `'none'`(默认) | 未标注 | 空圆圈 #5C5C63 |
| `'partial'` | 标注一半 | 圆圈 + 右上四分之一扇形,#5C5C63 |
| `'done'` | 标注完成 | 蓝色实心圆 + 对勾,#51A2FF 80% 不透明 |

图标带 `aria-label`(未标注 / 标注一半 / 标注完成),读屏能读出状态。按钮滑出时状态图标仍然显示。
| 选项卡片 × | #AAAAAA 无底色(Subtle Grey 小号) | 灰底 + #F2F2F2 |
| 问题类型箭头 | 朝下 | 菜单打开时朝上 |
| 问题卡片删除按钮 | 隐藏;标题行悬停时出现,#AAAAAA | 灰底 + 红色 #D44D64 |
| 问题卡片箭头 | 展开朝下 | 收起时旋转到朝右 |
| 新增问题加号 | #F2F2F2 无底色 | 灰底 |

## 5 · API

### SidePanel

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `kind` | `'workflow' \| 'tool' \| 'config'` | `'workflow'` | 外壳种类 |
| `tabs` | `TabItem[]` | — | workflow:顶部标签 `{ key, label, disabled? }` |
| `activeKey` | `string` | — | 受控选中标签 |
| `defaultActiveKey` | `string` | 第一个可用标签 | 非受控初始值 |
| `onChange` | `(key: string) => void` | — | 点击其他标签时触发 |
| `title` | `ReactNode` | — | config:顶部标题 |
| `footer` | `ReactNode` | — | workflow:贴底内容(全部删除) |
| `className` / `style` | | | 作用在外层 `<div>` |

### 工作流小件

| 组件 | Prop | 类型 | 说明 |
|---|---|---|---|
| `SidePanelTitleRow` | `title` | `ReactNode` | 必填,左侧 12px 标题 |
| | `extra` | `ReactNode` | 右侧操作,通常是 Button |
| `SidePanelCheckGroup` | `label` | `ReactNode` | 必填,上方标题 |
| | `children` | `ReactNode` | Checkbox,横排间距 16 |
| `SidePanelTeam` | `name` | `ReactNode` | 必填,团队名(过长省略) |
| | `avatar` | `ReactNode` | 20×20 圆内内容,默认用户图标 |
| | `onRemove` | `() => void` | 减号按钮;不传就不显示 |
| | `removeLabel` | `string` | 减号按钮的无障碍名,默认 `'移除'` |
| `SidePanelDivider` | — | | 分隔线,`role="separator"` |

### 工具内小件

| 组件 | Prop | 类型 | 说明 |
|---|---|---|---|
| `SidePanelToolbar` | `options` | `Array<string \| SwitcherOption>` | 必填,左侧 Switcher 选项 |
| | `value` / `defaultValue` / `onChange` | | 同 Switcher |
| | `actions` | `SidePanelToolAction[]` | 右侧图标按钮 `{ key, icon, label, onClick? }`,`label` 是无障碍名和悬停提示 |
| `SidePanelList` | `children` | `ReactNode` | SidePanelLabel,纵向间距 12 |
| `SidePanelLabel` | `index` | `ReactNode` | 必填,显示为 `#index` |
| | `name` | `ReactNode` | 必填,标签名(过长省略) |
| | `frame` | `ReactNode` | 右侧帧数文字,按钮滑出时隐藏 |
| | `icon` | `ReactNode` | 12×12 类型图标,默认剪贴板 |
| | `status` | `'none' \| 'partial' \| 'done'` | 最右侧标注状态:未标注(空圆圈)/ 标注一半 / 标注完成,默认 `'none'` |
| | `onLock` / `onHide` / `onDelete` | `() => void` | 行最右侧悬停时出现的按钮:锁定 / 隐藏 / 删除;不传就不显示 |
| `SidePanelNodeGroup` | `title` | `ReactNode` | 必填,卡片标题(标签/组) |
| | `caption` | `ReactNode` | 卡片上方 10px 灰字 |
| | `icon` | `ReactNode` | 标题图标,默认剪贴板 |
| `SidePanelNodeItem` | `index` / `name` | `ReactNode` | 必填 |
| | `frame` | `ReactNode` | 右侧帧数 |
| | `reason` | `ReactNode` | 下方 #AAAAAA 一行(判错原因) |
| | `icon` | `ReactNode` | 默认剪贴板 |

### 工具配置小件

| 组件 | Prop | 类型 | 说明 |
|---|---|---|---|
| `SidePanelToggle` | `label` | `ReactNode` | 必填,左侧文字 |
| | `checked` / `defaultChecked` / `onChange` / `disabled` | | 同 Toggle |
| `SidePanelExpand` | `title` | `ReactNode` | 必填,标题行文字 |
| | `open` | `boolean` | 受控展开状态 |
| | `defaultOpen` | `boolean` | 非受控初始值,默认 `true` |
| | `onOpenChange` | `(open: boolean) => void` | 点标题行时触发 |
| | `onDelete` | `() => void` | 悬停删除按钮;不传就不显示 |
| `SidePanelExpandItem` | `label` | `ReactNode` | 必填,上方标题 |
| | `extra` | `ReactNode` | 标题行右侧(新增选项按钮) |
| `SidePanelOption` | `name` | `ReactNode` | 必填,选项名 |
| | `onRemove` | `() => void` | × 按钮(小号 Subtle Grey);不传就不显示 |
| | `onAddChild` | `() => void` | 「添加子问题」链接;不传就不显示 |
| | `addChildText` | `ReactNode` | 默认 `'添加子问题'` |
| `SidePanelAdd` | `text` | `ReactNode` | 默认 `'新增问题'` |
| | `onAdd` | `() => void` | 加号按钮 |
| | `addLabel` | `string` | 加号的无障碍名,默认取 `text` |

所有小件都接受 `className` / `style` 和原生 div 属性。

## 6 · 尺寸规格

- 外壳:内边距 16。workflow 子元素间距 16,内容区间距 12;tool / config 子元素间距 20,config 内容区间距 12。
- 工作流标签:每个宽 56、文字居中,间距 20;蓝条 24×2,渐变 rgba(44,134,254,.8)→#006CFF,6px 发光。
- 团队行:高 24 · 头像 20×20 圆 · 头像与名字间距 8 · 减号按钮 24×24。标题行加号按钮 24×24、图标 11×11,与减号右对齐。
- 工具栏:Switcher 高 26(选项高 18,内边距 4×16);图标按钮 16×16,间距 6。
- 帧标签行:高 36 · 内边距 8 · 圆角 8 · #101112 · 1px #242628;类型图标 12×12;悬停按钮 20×20、图标 13×13、间距 4,三个共宽 68;触发区是行最右侧 72(68 + 间距 4);滑出 / 收回 0.3 秒。
- 节点组:标题行高 36 · #17191A;内容区内边距 8 · #101112;每项内边距 6×8 · 圆角 8 · 底色 #17191A · 无描边。卡片和每项都是填满宽度(fill),宽度随面板变:276 面板 → 卡片 242 → 每项 224。
- 问题卡片:标题行高 36 · 内边距 8×12 · #17191A;内容区内边距 8 · 间距 12 · #101112;箭头 14×14。
- 新增问题行:高 32 · 内边距 6×12 · 圆角 8;加号按钮 16×16、图标 11×11。
- 选项卡片:内边距 6×8 · 圆角 8 · #17191A;× 按钮 24×24(四边 -2 外边距,行高仍是 20)、图标 12×12。

## 7 · 不要这样用

- 不要在 workflow 外壳里放 `SidePanelToolbar`,也不要在 tool 外壳里传 `tabs`。每种外壳的顶部是固定的。
- 帧标签行不要常驻显示锁 / 眼 / 删按钮,只在鼠标移到行最右侧时出现。
- 不要把帧标签列表和节点组放在同一个 Tab 下,标注只放列表,修订只放节点组。
- 「全部删除」这类危险操作放 `footer` 贴底,不要夹在列表中间。
- 不要自己改面板宽度,三种外壳的宽度来自 Figma,工具区布局按这些宽度排。
