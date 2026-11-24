import { Field, Input, type FieldProps } from '../../src';
import { ChevronDownIcon, CircleIcon } from '../../src/icons';

// Same layout as reference/examples/_accept-form.html: Type × Layout, every boolean on.
// The Input inside has no `variant` — Field type="login" makes it Fill automatically.
function Sample(props: Pick<FieldProps, 'type' | 'layout'>) {
  return (
    <Field label="Title" required tooltip error="Text" description="Text" {...props}>
      <Input
        style={{ width: 400 }}
        placeholder="请输入"
        prefix={<CircleIcon />}
        suffix={<ChevronDownIcon />}
        allowClear
      />
    </Field>
  );
}

export function FieldDemo() {
  return (
    <div className="demo-field">
      <div className="wrap">
        <h1>Field 表单项 · React 组件（对照 reference/examples/_accept-form.html）</h1>
        <p className="sub">
          默认空态(后置下拉箭头) · 输入内容后自动出现圆形清除叉号(点击清空) · Label: Title + *(必填) + 信息图标 · Input 400 h32 前置圆圈 · Log in(Fill,占位12) / Regular(Outline,占位14)
        </p>
        <h2>Log in</h2>
        <div className="grid2">
          <div>
            <div className="cl">Vertical</div>
            <Sample type="login" />
          </div>
          <div>
            <div className="cl">Horizontal</div>
            <Sample type="login" layout="horizontal" />
          </div>
        </div>
        <h2>Regular</h2>
        <div className="grid2">
          <div>
            <div className="cl">Vertical</div>
            <Sample type="regular" />
          </div>
          <div>
            <div className="cl">Horizontal</div>
            <Sample type="regular" layout="horizontal" />
          </div>
        </div>
        <p className="hint">提示：在任意输入框里打字，后置会从下拉箭头变成圆形清除叉号；点叉号清空。</p>
      </div>
    </div>
  );
}
