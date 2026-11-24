import { useEffect, useState, type MouseEvent } from 'react';
import { NodeCard, NodeCardIcon, NodeFlow, toast } from '../../src';
import type { NodeCardType } from '../../src';

// Same sections as reference/examples/_accept-nodecard.html.
const ICONS: Array<[string, NodeCardType]> = [
  ['标注', 'annotation'],
  ['内审', 'internal-review'],
  ['审核', 'review'],
  ['验收', 'acceptance'],
];

const FLOW: Array<{ key: string; name: string; type?: NodeCardType }> = [
  { key: 'start', name: '原始数据' },
  { key: 'annotation', name: '标注', type: 'annotation' },
  { key: 'internal', name: '标注内审', type: 'internal-review' },
  { key: 'review', name: '专家审核', type: 'review' },
  { key: 'acceptance', name: '验收', type: 'acceptance' },
  { key: 'end', name: '完成' },
];

export function NodeCardDemo() {
  const [selected, setSelected] = useState<string | null>(null);

  // click blank area clears selection
  useEffect(() => {
    const clear = () => setSelected(null);
    document.addEventListener('click', clear);
    return () => document.removeEventListener('click', clear);
  }, []);

  return (
    <div className="demo-nodecard">
      <div className="wrap">
        <h1>Node Card 节点卡片 · 验收（2073:5449 / 2046:4582）</h1>
        <p className="sub">
          Default(紧凑84×42 r16) / Editable(160×78 r12 pad12×8) · 状态图标 20×20 r6 软底(标注蓝/内审紫/审核橙/验收青,glyph12) · State:
          Rest/Read only(.4)/Hover(边框#5C5C63)/Active(边框#006AFF.8) · 团队条 #17191A r8
        </p>

        <h2>状态图标 Node Card icon</h2>
        <div className="row" style={{ gap: 28 }}>
          {ICONS.map(([label, type]) => (
            <div className="cell" key={type}>
              <span className="cl">{label}</span>
              <NodeCardIcon type={type} />
            </div>
          ))}
        </div>

        <h2>Node Card 状态（Editable）</h2>
        <div className="row" style={{ gap: 24, alignItems: 'flex-start' }}>
          <div className="cell">
            <span className="cl">Rest</span>
            <NodeCard type="annotation" name="标注" onDelete={() => toast.info('删除 标注')} />
          </div>
          <div className="cell">
            <span className="cl">Read only</span>
            <NodeCard type="annotation" name="标注" readOnly onDelete={() => toast.info('删除 标注')} />
          </div>
          <div className="cell">
            <span className="cl">Hover</span>
            <NodeCard type="annotation" name="标注" className="is-hover" onDelete={() => toast.info('删除 标注')} />
          </div>
          <div className="cell">
            <span className="cl">Active / Selected</span>
            <NodeCard type="annotation" name="标注" selected onDelete={() => toast.info('删除 标注')} />
          </div>
        </div>

        <h2>Default 紧凑卡（起止节点，同样继承 Hover/Active 状态）</h2>
        <div className="row">
          <NodeCard compact name="原始数据" />
          <NodeCard compact name="完成" />
          <NodeCard compact name="选中示例" selected />
        </div>

        <h2>应用示例 — 垂直节点流程（点击卡片选中，蓝框；连线连接）</h2>
        <NodeFlow>
          {FLOW.map((n) => {
            const common = {
              name: n.name,
              selected: selected === n.key,
              onClick: (e: MouseEvent) => {
                e.stopPropagation();
                setSelected((cur) => (cur === n.key ? null : n.key));
              },
            };
            return n.type ? (
              <NodeCard key={n.key} {...common} type={n.type} onDelete={() => toast.info(`删除 ${n.name}`)} />
            ) : (
              <NodeCard key={n.key} {...common} compact />
            );
          })}
        </NodeFlow>
      </div>
    </div>
  );
}
