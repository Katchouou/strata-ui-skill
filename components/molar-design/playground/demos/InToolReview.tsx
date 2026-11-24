import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  DotsIcon, FunnelOutlineIcon, InToolLayout, InToolReviewActions, ListSortIcon, Pagination, SidePanelLabel, SidePanelList,
  SidePanelNodeGroup, SidePanelNodeItem, SidePanelToolbar, Toast, ToolCanvas, TuningIcon, type InToolAction, type ReviewDecision, type ToolCanvasColumn,
} from '../../src';
import './intool-review.css';

const text = 'A dog is a type of domesticated animal. Known for its loyalty and faithfulness, it can be found as a welcome guest in many households.';
const columns: ToolCanvasColumn[] = [
  { key: 'left', containers: [
    { key: 'image-box', name: 'Container_1', items: [{ key: 'image', type: 'image', name: 'Image_1', src: '/media/intool-reference.png' }] },
    { key: 'text-box', name: 'Container_1', items: [{ key: 'text', type: 'text', name: 'Text_1', content: text }, { key: 'md', type: 'markdown', name: 'Markdown_1', content: text }] },
  ] },
  { key: 'right', containers: [
    { key: 'audio-box', name: 'Container_1', items: [{ key: 'audio', type: 'audio', name: 'Audio_1', src: '/media/sample-audio.m4a' }] },
    { key: 'video-box', name: 'Container_1', items: [{ key: 'video', type: 'video', name: 'Video_1', src: '/media/sample-video.mp4' }] },
  ] },
];
const labels: Record<InToolAction, string> = { document: '文档', restart: '重置', save: '保存', settings: '设置', help: '帮助', info: '信息' };

function Example() {
  const [reviews, setReviews] = useState<Record<number, Record<string, ReviewDecision>>>({});
  const [mode, setMode] = useState('审核');
  const [panelTab, setPanelTab] = useState('标注');
  const [frame, setFrame] = useState(3);
  const [notice, setNotice] = useState('');
  const [epoch, setEpoch] = useState(0);
  const handleAction = (action: InToolAction) => {
    if (action === 'restart') { setEpoch(value => value + 1); setFrame(3); }
    setNotice(labels[action]);
  };
  return <>
    <InToolLayout header={{ taskTitle: '任务名 · 当前条目名', modes: ['审核', '标注'], mode, onModeChange: setMode, onAction: handleAction,
      taskMenu: { items: [{ key: 'current', label: '任务名 · 当前条目名' }] }, onBack: () => setNotice('返回'),
      onDecision: action => setNotice({ reject: '打回', submit: '提交标注', abandon: '放弃' }[action]),
      decisionActions: mode === '审核' ? <InToolReviewActions onDecision={action => setNotice({ skip: '跳过', reject: '打回', approve: '通过' }[action])} /> : undefined,
    }} sidePanel={mode === '审核' ? <span>审核列表</span> : <>
      <SidePanelToolbar options={['标注', '修订']} value={panelTab} onChange={setPanelTab} actions={[
        { key: 'list', label: '列表', icon: <ListSortIcon /> }, { key: 'settings', label: '设置', icon: <TuningIcon /> },
        { key: 'filter', label: '筛选', icon: <FunnelOutlineIcon /> }, { key: 'more', label: '更多', icon: <DotsIcon /> },
      ].map(action => ({ ...action, onClick: () => setNotice(action.label) }))} />
      {panelTab === '标注' && <SidePanelList>{Array.from({ length: 8 }, (_, index) => <SidePanelLabel key={index} index={1} name="标签名称" frame="第n帧"
        status={index === 0 ? 'done' : index === 2 ? 'partial' : 'none'} />)}</SidePanelList>}
      <SidePanelNodeGroup caption="节点：整数团队123验收" title="标签/组"><SidePanelNodeItem index={1} name="标签名称" frame="第n帧" reason="判错原因：场景判断需要修订" />
        <SidePanelNodeItem index={1} name="标签名称" frame="第n帧" reason="判错原因：场景判断需要修订" /></SidePanelNodeGroup>
    </>} footer={<div className="intool-review__footer"><span>操作</span><Pagination type="frames" pageCount={32} current={frame} onChange={setFrame} /></div>}>
      <ToolCanvas key={`${epoch}:${frame}`} mode={mode === '审核' ? 'review' : 'preview'} defaultValue={columns}
        reviews={reviews[frame]} onReview={(item, decision) => setReviews(current => ({ ...current, [frame]: { ...current[frame], [item.key]: decision } }))}
        style={{ height: '100%', padding: 0 }} />
    </InToolLayout>
    {notice && <div className="intool-review__notice"><Toast onClose={() => setNotice('')}>{notice}</Toast></div>}
  </>;
}

createRoot(document.getElementById('root')!).render(<Example />);
