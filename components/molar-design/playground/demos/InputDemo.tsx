import { Input, Textarea, type InputProps } from '../../src';
import { ChevronDownIcon, CircleIcon } from '../../src/icons';

// Same 7 states, same order and sample text as reference/examples/_accept-input.html.
// Static states use the replicated .is-* classes; Typing = focused with a value + clear button.
const STATES: Array<{ label: string; props: Partial<InputProps> }> = [
  { label: 'Rest', props: { placeholder: '请输入' } },
  { label: 'Rest w value', props: { defaultValue: '已填写内容' } },
  { label: 'Hover', props: { placeholder: '请输入', className: 'is-hover' } },
  { label: 'Active', props: { placeholder: '请输入', className: 'is-active' } },
  { label: 'Typing', props: { defaultValue: '已填写内容', className: 'is-focus', allowClear: true } },
  { label: 'Error', props: { defaultValue: '格式不正确', status: 'error' } },
  { label: 'Disable', props: { placeholder: '请输入', disabled: true } },
];

function Row(base: InputProps) {
  return (
    <div className="srow">
      {STATES.map((s) => (
        <div className="scell" key={s.label}>
          <span className="stlabel">{s.label}</span>
          <Input prefix={<CircleIcon />} suffix={<ChevronDownIcon />} {...base} {...s.props} />
        </div>
      ))}
    </div>
  );
}

export function InputDemo() {
  return (
    <div className="demo-input">
      <div className="wrap">
        <h1>Input 输入框 · React 组件（对照 reference/examples/_accept-input.html）</h1>
        <p className="sub">
          Outline:边框色变,底恒#101112 · Fill:无边框,底#242628,Hover/Active/Typing 叠加高亮 rgba(136,148,174,.1) · Size L14/S12 · Typing 尾=清除❎ · 28变体
        </p>
        <div className="grp">
          <div className="gcol-label">Outline</div>
          <div className="gcol-body">
            <div className="tnote">边框色随状态；后置箭头 Active 变亮</div>
            <div className="sz-label">Large Size (h32, 字号14)</div>
            <Row />
            <div className="sz-label">Small Size (h24, 字号12)</div>
            <Row size="small" />
          </div>
        </div>
        <div className="grp">
          <div className="gcol-label">Fill</div>
          <div className="gcol-body">
            <div className="tnote">底色#242628；Hover/Active/Typing 背景叠加 10% 高亮；Error 文字红</div>
            <div className="sz-label">Large Size (h32, 字号14)</div>
            <Row variant="fill" />
            <div className="sz-label">Small Size (h24, 字号12)</div>
            <Row variant="fill" size="small" />
          </div>
        </div>
        <div className="grp">
          <div className="gcol-label">Textarea</div>
          <div className="gcol-body">
            <div style={{ width: 360 }}>
              <Textarea rows={3} placeholder="多行输入" />
            </div>
          </div>
        </div>
        <p className="hint">Typing 列圆形 ✕ 可点击清空内容。</p>
      </div>
    </div>
  );
}
