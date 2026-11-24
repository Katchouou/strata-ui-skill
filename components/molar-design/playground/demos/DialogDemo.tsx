import { useState } from 'react';
import { Button, Dialog, Select, UsersGroupIcon, toast, type SelectOption } from '../../src';
import { DialogBox } from '../../src/components/dialog/Dialog';

const PERMISSION: SelectOption[] = [
  { value: 'view', label: '可查看' },
  { value: 'edit', label: '可编辑' },
];

const STATUS: SelectOption[] = [
  { value: 'active', label: '进行中' },
  { value: 'paused', label: '已暂停' },
  { value: 'completed', label: '已完成' },
];

// Same sections as reference/examples/_accept-dialog.html, followed by live dialogs.
export function DialogDemo() {
  const [open, setOpen] = useState<null | 'leave' | 'remove' | 'team' | 'share' | 'status'>(null);
  const [status, setStatus] = useState<string | number | null>('active');
  const [perm, setPerm] = useState<string | number | null>('view');
  const close = () => setOpen(null);

  return (
    <div className="demo-dialog">
      <div className="wrap" id="ref-specimens">
        <h1>Dialog 对话框 · 验收（2125:2019 / 2991:58405）</h1>
        <p className="sub">bg #242628 · r8 · 阴影 y8 blur8.3 · 标题16/600 · Small总高204(header56+body84+footer64) · <b>divider 默认隐藏</b>:居中对话框(Small / Large)都不显示,仅点按钮 / 下拉打开的特殊尺寸面板才显示(#323638)</p>
        <h2>Dialog · Title small（560，纯文字，无分隔线）</h2>
        <DialogBox status="warning" title="确认离开当前页面？" cancelText="留在此页" okText="离开">
          当前页面有未保存的修改，直接离开将丢失这些更改。
        </DialogBox>
        <h2>Dialog · Title Large（480，内容面板，默认无分隔线）</h2>
        <DialogBox size="large" title="确认离开当前页面？" subtitle="仅显示当前任务可用团队" cancelText="留在此页" />
      </div>

      <div className="wrap">
        <h2>交互示例(点 ✕、取消、按 Esc 关闭;点遮罩不关闭)</h2>
        <div className="m-row" style={{ gap: 12 }}>
          <Button onClick={() => setOpen('leave')}>Small · warning</Button>
          <Button onClick={() => setOpen('remove')}>Small · error</Button>
          <Button onClick={() => setOpen('team')}>Large · 内容面板</Button>
          <Button onClick={() => setOpen('share')}>分享此任务(Title small + 分隔线)</Button>
          <Button onClick={() => setOpen('status')}>Small · 内含 Select(深色菜单)</Button>
        </div>
      </div>

      <Dialog
        open={open === 'status'}
        onClose={close}
        title="修改任务状态"
        onOk={() => {
          close();
          toast.success('状态已更新');
        }}
      >
        {/* a box control inside a dialog fills the body width */}
        <Select options={STATUS} value={status} onChange={(v) => setStatus(v)} />
      </Dialog>

      <Dialog
        open={open === 'leave'}
        onClose={close}
        status="warning"
        title="确认离开当前页面？"
        cancelText="留在此页"
        okText="离开"
        onOk={close}
      >
        当前页面有未保存的修改，直接离开将丢失这些更改。
      </Dialog>

      <Dialog
        open={open === 'remove'}
        onClose={close}
        status="error"
        title="确认移出成员？"
        okText="确认"
        onOk={() => {
          close();
          toast.success('已移出 2 位成员');
        }}
      >
        确认从「点云标注小组」移出所选 2 位成员？
      </Dialog>

      <Dialog
        open={open === 'team'}
        onClose={close}
        size="large"
        title="分配团队"
        subtitle="仅显示当前任务可用团队"
        onOk={close}
      >
        <div style={{ padding: 12, color: 'var(--molar-system-neutral-foreground-3)' }}>面板内容(列表、表格等)</div>
      </Dialog>

      {/* 分享此任务 (Figma 1710:64578): Title small, both dividers shown, body = note + team row with a
          permission select, footer = one small primary button */}
      <Dialog
        open={open === 'share'}
        onClose={close}
        size="large"
        titleSize="small"
        showDividers
        title="分享此任务"
        className="demo-share"
        footer={
          <Button variant="primary" size="small" onClick={() => { close(); toast.success('链接已复制'); }}>
            复制链接
          </Button>
        }
      >
        <p className="demo-share__note">
          People in this team with the link get the selected permission when they enter the task. This permission applies to new
          members only; existing member permissions do not change.
        </p>
        <div className="demo-share__row">
          <span className="demo-share__team">
            <UsersGroupIcon />
            图灵整数智能
          </span>
          <Select className="demo-share__perm" options={PERMISSION} value={perm} onChange={(v) => setPerm(v)} />
        </div>
      </Dialog>
    </div>
  );
}
