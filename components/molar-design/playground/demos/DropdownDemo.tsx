import { useState, type Key } from 'react';
import { Button, CaretDownIcon, CheckIcon, Checkbox, Dropdown, Menu, PlusIcon, Select, toast } from '../../src';
import type { MenuItem, SelectOption, SelectOptionGroup } from '../../src';

// Same sections as reference/examples/_accept-dropdown.html, then live Select / Dropdown examples.
// The variants grid shows single rows outside a menu, so it uses the row classes directly
// (with the library icons); the application examples are real <Menu> components.

function Check() {
  return (
    <span className="m-menu__check">
      <CheckIcon />
    </span>
  );
}

const VARIANTS: Array<{ label: string; row: JSX.Element }> = [
  { label: 'Single-L1 Rest', row: <div className="m-menu__item"><span className="m-menu__grow">content</span><Check /></div> },
  { label: 'Single-L1 Hover', row: <div className="m-menu__item is-hover"><span className="m-menu__grow">content</span><Check /></div> },
  { label: 'Single-L1 Checked', row: <div className="m-menu__item is-selected"><span className="m-menu__grow">content</span><Check /></div> },
  { label: 'Single-L2 缩进', row: <div className="m-menu__item m-menu__item--l2"><span className="m-menu__grow">content</span><Check /></div> },
  {
    label: 'Multi-L1 Uncheck',
    row: (
      <div className="m-menu__item">
        <Checkbox readOnly checked={false} style={{ pointerEvents: 'none' }} />
        <span className="m-menu__grow">content</span>
      </div>
    ),
  },
  {
    label: 'Multi-L1 Checked',
    row: (
      <div className="m-menu__item">
        <Checkbox readOnly checked style={{ pointerEvents: 'none' }} />
        <span className="m-menu__grow">content</span>
      </div>
    ),
  },
  {
    label: 'Header',
    row: (
      <div className="m-menu__header">
        <span className="m-menu__grow">Header</span>
        <span className="m-menu__hcaret">
          <CaretDownIcon />
        </span>
      </div>
    ),
  },
  { label: 'Divider', row: <div style={{ width: 200 }}><div className="m-menu__divider" /></div> },
  {
    label: 'Button 新建项',
    row: (
      <button type="button" className="m-menu__btn">
        <span className="m-menu__icon">
          <PlusIcon />
        </span>
        新建任务
      </button>
    ),
  },
];

const content = (key: string) => ({ key, label: 'content' });

// Outline / Fill example: + 新建任务, divider, two collapsible groups; second row selected
const PANEL_ITEMS: MenuItem[] = [
  { type: 'action', key: 'new', label: '新建任务', onClick: () => toast.info('点击了 新建任务') },
  { type: 'divider' },
  { type: 'group', key: 'g1', label: 'Header', children: [content('a1'), content('a2'), content('a3')] },
  { type: 'group', key: 'g2', label: 'Header', children: [content('b1'), content('b2'), content('b3')] },
];
const REGULAR_ITEMS: MenuItem[] = [content('r1'), content('r2'), content('r3'), content('r4')];

const STATUS: SelectOption[] = [
  { value: 'active', label: '进行中' },
  { value: 'not-started', label: '未开始' },
  { value: 'completed', label: '已完成' },
  { value: 'paused', label: '已暂停' },
  { value: 'ended', label: '已结束', disabled: true },
];

const MEMBERS: SelectOptionGroup[] = [
  {
    label: '标注组',
    options: [
      { value: 'u1', label: '帕梅拉' },
      { value: 'u2', label: '李明' },
      { value: 'u3', label: '王芳' },
    ],
  },
  {
    label: '审核组',
    options: [
      { value: 'u4', label: '张伟' },
      { value: 'u5', label: '刘洋' },
      { value: 'u6', label: '陈静' },
    ],
  },
];

function LiveExamples() {
  const [single, setSingle] = useState<string | number | null>(null);
  const [multi, setMulti] = useState<Array<string | number>>(['active']);
  const [member, setMember] = useState<string | number | null>(null);
  const [lastAction, setLastAction] = useState<Key | null>(null);
  const [inPanel, setInPanel] = useState<string | number | null>(null);

  return (
    <div className="live">
      <div className="excol">
        <div className="exh">Select · 单选</div>
        <Select style={{ width: 240 }} options={STATUS} value={single} onChange={(v) => setSingle(v)} />
        <span className="note">value: {String(single)}</span>
      </div>
      <div className="excol">
        <div className="exh">Select · 多选（菜单保持打开）</div>
        <Select style={{ width: 240 }} multiple options={STATUS} value={multi} onChange={(v) => setMulti(v)} />
        <span className="note">value: [{multi.join(', ')}]</span>
      </div>
      <div className="excol">
        <div className="exh">Select · 搜索 + 分组</div>
        <Select
          style={{ width: 240 }}
          search
          searchPlaceholder="搜索成员"
          options={MEMBERS}
          value={member}
          onChange={(v) => setMember(v)}
        />
        <span className="note">value: {String(member)}</span>
      </div>
      <div className="excol">
        <div className="exh">Dropdown · 按钮触发（操作菜单）</div>
        <Dropdown
          menu={{
            items: [
              { key: 'edit', label: '编辑' },
              { key: 'copy', label: '复制' },
              { key: 'archive', label: '归档' },
              { key: 'delete', label: '删除', disabled: true },
            ],
            onItemClick: (key) => setLastAction(key),
          }}
        >
          <Button chevron>更多操作</Button>
        </Dropdown>
        <span className="note">最近点击: {lastAction == null ? '无' : String(lastAction)}</span>
      </div>
      <div className="excol">
        <div className="exh">Select · 面板内（#242628 面板 → 深色 Regular）</div>
        <div style={{ padding: 12, background: 'var(--molar-system-neutral-background-4)', borderRadius: 8 }}>
          <Select dark style={{ width: 216 }} options={STATUS} value={inPanel} onChange={(v) => setInPanel(v)} />
        </div>
        <span className="note">value: {String(inPanel)}</span>
      </div>
    </div>
  );
}

export function DropdownDemo() {
  return (
    <div className="demo-dropdown">
      <div className="wrap" id="ref-specimens">
        <h1>Dropdown 下拉 · 验收（组件集 2102:7633 + 应用示例 2099:18794）</h1>
        <p className="sub">菜单项 h32/Header h24/Button h28 · rest #AAAAAA → hover bg10% + #F2F2F2 · 菜单容器 #242628 r8 pad4 gap2</p>

        <h2>组件变体 Variants</h2>
        <div className="vgrid">
          {VARIANTS.map((v) => (
            <div className="vrow" key={v.label}>
              <span className="vlbl">{v.label}</span>
              <div className="vdemo">{v.row}</div>
            </div>
          ))}
        </div>

        <h2>应用示例 Application Example（三种容器，取自节点 2099:18794）</h2>
        <div className="examples">
          <div className="excol">
            <div className="exh">Outline（容器 #0B0D0E · 搜索框 #0B0D0E · 分隔线 #242628）</div>
            <Menu style={{ width: 424 }} mode="single" defaultSelectedKeys={['a2']} search="outline" items={PANEL_ITEMS} />
          </div>
          <div className="excol">
            <div className="exh">Fill（容器 #242628 · 搜索框 #17191A · 分隔线 #323638）</div>
            <Menu style={{ width: 424 }} mode="single" defaultSelectedKeys={['a2']} search="fill" items={PANEL_ITEMS} />
          </div>
          <div className="excol">
            <div className="exh">Regular（纯列表 160 宽 · 容器 #242628）</div>
            <Menu style={{ width: 160, minWidth: 160 }} mode="single" defaultSelectedKeys={['r2']} items={REGULAR_ITEMS} />
          </div>
          <div className="excol">
            <div className="exh">Dark Regular（3143:6997 · 纯列表 160 宽 · 容器 #0B0D0E）</div>
            <Menu dark style={{ width: 160, minWidth: 160 }} mode="single" defaultSelectedKeys={['r2']} items={REGULAR_ITEMS} />
          </div>
        </div>
      </div>

      <div className="wrap" style={{ paddingTop: 0 }}>
        <h2>交互示例（点击外部 / Esc 关闭，方向键 + Enter 选择）</h2>
        <LiveExamples />
      </div>
    </div>
  );
}
