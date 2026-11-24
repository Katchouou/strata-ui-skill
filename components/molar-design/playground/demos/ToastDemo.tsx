import { useState } from 'react';
import { ActionBar, Button, Pagination, Toast, toast } from '../../src';
import type { ToastStatus } from '../../src';

// Same sections as reference/examples/_accept-toast.html (Toast · Action bar · Pagination),
// followed by interactive examples.
const STATUSES: Array<{ status: ToastStatus; label: string; text: string }> = [
  { status: 'success', label: 'Status=Success', text: '这里是成功' },
  { status: 'info', label: 'Status=Info', text: '这里是信息' },
  { status: 'error', label: 'Status=Error', text: '这里是错误' },
  { status: 'loading', label: 'Status=Loading', text: '这里是加载' },
  { status: 'warning', label: 'Status=Warning', text: '这里是提醒' },
];

const ACTIONS = [
  { key: 'a', label: '分配团队' },
  { key: 'b', label: '分配团队' },
  { key: 'c', label: '分配团队' },
];

export function ToastDemo() {
  const [selected, setSelected] = useState(15);
  const [page, setPage] = useState(1);
  const [frame, setFrame] = useState(3);

  const upload = () => {
    const id = toast.loading('上传中…');
    window.setTimeout(() => toast.success('上传完成', { id }), 1500);
  };

  return (
    <div className="demo-toast">
      <div className="wrap" id="ref-specimens">
        <h1>Toast · 验收（1:1）</h1>
        <p className="sub">h36 · bg #2D3036 · radius8 · pad 8×24 · gap12 · drop-shadow(0 8 8.3 rgba(16,17,18,.22)) · 左组 gap6 (状态icon16 + 文字14/#F2F2F2) · 关闭X 12/#AAAAAA · loading 静态</p>
        <div className="stack">
          {STATUSES.map((s) => (
            <div className="row" key={s.status}>
              <div className="cl">{s.label}</div>
              <Toast status={s.status}>{s.text}</Toast>
            </div>
          ))}
        </div>

        <h2>Action bar · 验收（1:1）</h2>
        <p className="sub">容器 pad6×12 gap4 bg#242628 r8 drop-shadow(0 4 8.3 rgba(49,53,62,.2)) · 计数 文字#51A2FF 12/500 (无底色) · 操作按钮采用 Small Outline Button 原生状态 · 关闭X 12/#AAAAAA</p>
        <div className="stack">
          <ActionBar count={15} actions={ACTIONS} onClose={() => {}} />
        </div>
        <p className="sub2">操作按钮 = Small Outline Button 原生状态：</p>
        <div className="m-row">
          <div className="st"><div className="cl">Rest</div><Button variant="outline" size="small">分配团队</Button></div>
          <div className="st"><div className="cl">Hover</div><Button variant="outline" size="small" className="is-hover">分配团队</Button></div>
          <div className="st"><div className="cl">Pressed</div><Button variant="outline" size="small" className="is-pressed">分配团队</Button></div>
          <div className="st"><div className="cl">Disabled</div><Button variant="outline" size="small" disabled>分配团队</Button></div>
        </div>

        <h2>Pagination · 验收（1:1）</h2>
        <p className="sub">h32 pad4 gap8 bg#0B0D0E r8 · 箭头 24×24 #8894AE描边1px (next镜像·prev禁用) · 页码固定24×24 14/400 选中bg rgba(100,107,120,.2)文字#F2F2F2 未选#8894AE · 跳页输入 80×24 bg#17191A r8</p>
        <div className="stack">
          <Pagination pageCount={6} />
        </div>
      </div>

      <div className="wrap">
        <h2>交互示例</h2>
        <p className="sub2">toast.xxx() 弹出在页面顶部居中,3 秒后消失;loading 不自动消失,可用同一个 id 换成成功</p>
        <div className="m-row" style={{ gap: 12 }}>
          <Button onClick={() => toast.success('保存成功')}>success</Button>
          <Button onClick={() => toast.info('已复制到剪贴板')}>info</Button>
          <Button onClick={() => toast.error('保存失败,请重试')}>error</Button>
          <Button onClick={() => toast.warning('还有 3 项未填写')}>warning</Button>
          <Button onClick={upload}>loading → success</Button>
          <Button variant="ghost" onClick={() => toast.closeAll()}>全部关闭</Button>
        </div>

        <p className="sub2">Action bar:点 ✕ 清空选择</p>
        <div className="m-row" style={{ gap: 12, minHeight: 36 }}>
          {selected > 0 ? (
            <ActionBar
              count={selected}
              actions={[
                { key: 'team', label: '分配团队', onClick: () => toast.success(`已为 ${selected} 条分配团队`) },
                { key: 'export', label: '导出' },
                { key: 'del', label: '删除' },
              ]}
              onClose={() => setSelected(0)}
            />
          ) : (
            <Button size="small" onClick={() => setSelected(15)}>重新选中 15 条</Button>
          )}
        </div>

        <p className="sub2">Pagination · 默认:共 320 条、每页 10 条 → 32 页,一次显示 10 个页码;左右箭头翻 10 个页码(1–10 → 11–20),点数字或跳页框回车才切换页(当前第 {page} 页)</p>
        <div className="stack">
          <Pagination total={320} pageSize={10} current={page} onChange={setPage} />
        </div>

        <p className="sub2">Pagination · type="frames" 工具内帧数条:高 24,共 100 帧,一屏 32 帧横向滚动;左右箭头翻一屏(1–32 → 33–64),点数字才切换帧(当前第 {frame} 帧)</p>
        <div className="stack">
          <Pagination type="frames" pageCount={100} current={frame} onChange={setFrame} />
        </div>
        <p className="sub2">宽度不够时一屏帧数按容器宽度算,箭头同样按屏翻(容器宽 360)</p>
        <div style={{ width: 360 }}>
          <Pagination type="frames" pageCount={100} current={frame} onChange={setFrame} />
        </div>
      </div>
    </div>
  );
}
