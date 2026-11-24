import { useState } from 'react';
import { DatePicker, DateRangePicker } from '../../src';

// Same three cards as reference/examples/_accept-datepicker.html (May 2026, today = the 20th),
// then the live single-date picker and the range trigger.
const TODAY = new Date(2026, 4, 20);
const RANGE: [Date, Date] = [new Date(2026, 4, 13), new Date(2026, 4, 16)];
const fmt = (d: Date | null | undefined) =>
  d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '空';

function LiveExamples() {
  const [single, setSingle] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(new Date(2026, 4, 1));
  const [range, setRange] = useState<[Date, Date] | null>(null);
  return (
    <div className="grid live">
      <div className="col">
        <div className="cl">DateRangePicker · 未选时「选择日期」(136×34)，选定后显示起止日期 (220×34，悬停出现清除)</div>
        <DateRangePicker value={range} onChange={setRange} />
        <div className="cl">value: {range ? `${fmt(range[0])} → ${fmt(range[1])}` : 'null'}</div>
        <div className="cl">有值</div>
        <DateRangePicker defaultValue={RANGE} />
        <div className="cl">禁用</div>
        <DateRangePicker disabled />
      </div>
      <div className="col">
        <div className="cl">单日 · Today footer（点击日期选中，“今天”跳回今天）</div>
        <DatePicker value={single} onChange={setSingle} />
        <div className="cl">value: {fmt(single)}</div>
      </div>
      <div className="col">
        <div className="cl">月视图 · 点击选择月份</div>
        <DatePicker picker="month" value={month} onChange={setMonth} />
        <div className="cl">value: {month ? `${month.getFullYear()}年${month.getMonth() + 1}月` : '空'}</div>
      </div>
    </div>
  );
}

export function DatePickerDemo() {
  return (
    <div className="demo-datepicker">
      <div className="wrap" id="ref-specimens">
        <h1>Date picker · 验收（1:1）</h1>
        <p className="sub">
          日历卡片 bg#242628 三段(Header h48 / Body pad16 / Footer h48 顶部1px描边) · 日视图312宽 · 月视图280宽 · Day cell 40×24(内24×24圆角) 状态: Rest/Hover(#8894AE@10)/Selected·Start·End(#006AFF)/Today(#006AFF描边)/区间band(#51A2FF@8) · Month cell 64×24 Rest/Hover(#323638)/Active(#006AFF) · Footer: Today(居中"今天"#DEE2E8) / ActionBar(清除#2D3036 + 确定#006AFF)
        </p>
        <div className="grid">
          <div className="col">
            <div className="cl">日视图 · ActionBar footer · 区间选择(13–16) · 今天20</div>
            <DatePicker mode="range" footer="action" today={TODAY} defaultValue={RANGE} />
          </div>
          <div className="col">
            <div className="cl">日视图 · Today footer</div>
            <DatePicker mode="range" footer="today" today={TODAY} defaultValue={RANGE} />
          </div>
          <div className="col">
            <div className="cl">月视图 · 5月选中</div>
            <DatePicker picker="month" today={TODAY} defaultValue={new Date(2026, 4, 1)} />
          </div>
        </div>
      </div>

      <div className="wrap" style={{ paddingTop: 0 }}>
        <h2>交互示例</h2>
        <LiveExamples />
      </div>
    </div>
  );
}
