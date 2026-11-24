# DatePicker 日期选择 / DateRangePicker 日期区间

选择日期、日期区间或月份。Figma Date picker `2177:34705`。

本目录导出两个组件:

| 组件 | 是什么 |
|---|---|
| `DatePicker` | 日历卡片本身(日视图或月视图),直接画在页面或弹层里 |
| `DateRangePicker` | 区间输入框。未选时显示"选择日期",选定后显示起止日期;点击弹出单月日历,点"确定"生效 |

## 1 · 引入

```tsx
import { DatePicker, DateRangePicker } from '@molar/design-system';
```

## 2 · 用法

列表页按时间筛选(最常用):

```tsx
const [range, setRange] = useState<[Date, Date] | null>(null);
<DateRangePicker value={range} onChange={setRange} />
```

- 日历里的选择先存为草稿,点"确定"才调用 `onChange`;按 Esc 或点外部关闭时丢弃草稿。
- 只点了一天就"确定",区间为同一天。
- 有值时悬停输入框,右侧出现清除按钮(和 Input / Search 的清除一样),点击后 `onChange(null)`。日历里的"清除"也会 `onChange(null)`。

单日日历:

```tsx
<DatePicker value={date} onChange={setDate} />
```

区间日历(选完起点后,悬停的日期会预览区间):

```tsx
<DatePicker mode="range" value={range} onChange={setRange} onConfirm={commit} />
```

月份:

```tsx
<DatePicker picker="month" value={month} onChange={setMonth} />  {/* 返回该月 1 日 */}
```

## 3 · 选哪种

| 写法 | 宽 | 页脚默认 | 选择方式 |
|---|---|---|---|
| `DatePicker`(单日) | 312 | `today`:居中"今天",点击跳到并选中今天 | 点一下选中 |
| `DatePicker mode="range"` | 312 | `action`:清除 + 确定 | 第一下起点,第二下终点(比起点早会自动互换),第三下重新开始 |
| `DatePicker picker="month"` | 280 | `none` | 4×3 月份格,点一下选中 |
| `DateRangePicker` | 触发器:未选 136×34,有值 220×34 | 弹出 `mode="range"` 日历 | 同区间日历,点"确定"生效 |

日视图固定 6 行,从周日开始。上月 / 下月的日期显示为灰色,点击会切换到那个月并选中。头部按钮:« 上一年 · ‹ 上一月 · › 下一月 · » 下一年;月视图只有 ‹ › 切换年份。

## 4 · API

### DatePicker

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `picker` | `'date' \| 'month'` | `'date'` | 日视图 / 月视图;区间只支持日视图 |
| `mode` | `'single' \| 'range'` | `'single'` | 单日 / 区间 |
| `value` | 单日 `Date \| null`;区间 `[Date \| null, Date \| null]` | — | 受控值 |
| `defaultValue` | 同上 | — | 非受控初始值 |
| `onChange` | 单日 `(date: Date) => void`;区间 `(range) => void` | — | 选择变化;区间选完起点时为 `[start, null]` |
| `footer` | `'today' \| 'action' \| 'none'` | 见第 3 节 | 页脚类型 |
| `onConfirm` | 单日 `(date \| null) => void`;区间 `(range) => void` | — | 点"确定"(`action` 页脚) |
| `onClear` | `() => void` | — | 点"清除",选择会先被清空 |
| `defaultViewDate` | `Date` | 已选日期,否则今天 | 初始显示哪个月 |
| `today` | `Date` | `new Date()` | 覆盖"今天"(如用服务器时间) |
| `className` / `style` | | | 作用在日历卡片 |

### DateRangePicker

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `[Date, Date] \| null` | — | 受控值,`null` 为未选 |
| `defaultValue` | `[Date, Date] \| null` | `null` | 非受控初始值 |
| `onChange` | `(range: [Date, Date] \| null) => void` | — | 点"确定"、"清除"或清除按钮时触发 |
| `placeholder` | `ReactNode` | `'选择日期'` | 未选时的占位文字 |
| `format` | `(date: Date) => string` | `YYYY-MM-DD` | 日期显示格式 |
| `allowClear` | `boolean` | `true` | 有值时悬停显示清除按钮 |
| `disabled` | `boolean` | `false` | 40% 透明度,不可打开 |
| `open` / `defaultOpen` / `onOpenChange` | | | 控制日历开关 |
| `today` | `Date` | `new Date()` | 覆盖日历里的"今天" |
| `className` / `style` | | | 作用在触发器 |

## 5 · 尺寸规格

**日历卡片**:底色 #242628,四角圆角 8。头部高 48、左右内边距 16,标题 14/20 中粗 #F2F2F2,翻页按钮 16×16 #AAAAAA(悬停 #F2F2F2)、间距 8。内容区内边距 16;星期行 7×40,14px #F4F5F7;日期行间距 8。

**日期格**:外框 40×24,内部 24×24 圆角 8,字号 12。悬停底色 #8894AE 10%;选中 / 起点 / 终点底色 #006AFF;今天 1px #006AFF 描边;区间带 #51A2FF 8%,两端圆角 8;其他月份日期 #5C5C63。

**月份格**:64×24 圆角 8,14px #FFFFFF,每行 3 格间距 28、上下内边距 8。悬停 #323638,选中 #006AFF。

**页脚**:高 48,内边距 6×16,顶部 1px 描边(今天 #242628 / 操作 #323638)。"今天" 14px #DEE2E8。按钮最小宽 80、高 24、圆角 8、间距 4:清除 #2D3036,确定 #006AFF。

**DateRangePicker 触发器**:高 34 · 内边距 0×12 · 底色 #0B0D0E · 圆角 8 · 字号 12/18。未选时(Figma `2038:3503`)宽 136(与 Filter 默认型一致,占位文字更长时自动变宽),日历图标 14 · 占位 #8894AE · 下箭头 14 #8894AE 靠右,间距 8。有值时宽 220,日历图标 14 · 开始日期 · 箭头 10 · 结束日期 #F2F2F2 · 清除 14(悬停出现),间距 7。静止无边框,悬停 / 键盘聚焦边框 #51A2FF 50%,打开时 #006AFF 80%。日历弹层在下方 4px(下方放不下时翻到上方),圆角 8。

## 6 · 不要这样用

- 列表筛选时间段用 DateRangePicker,不要自己拼两个 DatePicker。
- 区间日历不要用 `today` 页脚,它没有"确定",用户无法提交。
- 月视图不要加页脚。
