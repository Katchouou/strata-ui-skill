import { Checkbox, Radio, type CheckboxProps } from '../../src';

// Same matrix as reference/examples/_accept-checkbox.html. Everything stays clickable.
const STATES: Array<{ label: string; props: Partial<CheckboxProps> }> = [
  { label: 'Rest', props: {} },
  { label: 'Hover', props: { className: 'is-hover' } },
  { label: 'Pressed', props: { className: 'is-pressed' } },
  { label: 'Disable', props: { disabled: true } },
];

export function CheckboxDemo() {
  return (
    <div className="demo-checkbox">
      <div className="wrap">
        <h1>Checkbox / Radio · React 组件（对照 reference/examples/_accept-checkbox.html）</h1>
        <p className="sub">
          box14 · 描边1px · 真实勾/减号(SVG mask) · checked rgba(0,106,255,.8)/标准hover#006AFF/圆形hover环#51A2FF · 圆选中心点#51A2FF · disable0.4 · 纯 :checked 驱动,可点击切换
        </p>
        <h2>组件变体 Variants（可点击切换）</h2>
        <div className="mwrap">
          <table className="vtable">
            <thead>
              <tr>
                <th>Standard 方形</th>
                {STATES.map((s) => (
                  <th key={s.label}>{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'Unchecked', props: {} },
                { label: 'Checked', props: { defaultChecked: true } },
                { label: 'Indeterminate', props: { indeterminate: true } },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="rl">{row.label}</td>
                  {STATES.map((s) => (
                    <td key={s.label}>
                      <Checkbox {...row.props} {...s.props}>content</Checkbox>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <table className="vtable">
            <thead>
              <tr>
                <th>Circular 圆</th>
                {STATES.map((s) => (
                  <th key={s.label}>{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'Unchecked', checked: false },
                { label: 'Checked', checked: true },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="rl">{row.label}</td>
                  {STATES.map((s) => (
                    <td key={s.label}>
                      {/* each cell its own name so cells don't uncheck each other */}
                      <Radio name={`r-${row.label}-${s.label}`} defaultChecked={row.checked} {...s.props}>
                        content
                      </Radio>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
