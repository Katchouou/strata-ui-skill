import { forwardRef, type ComponentType } from 'react';
import {
  NodeAcceptanceIcon,
  NodeAnnotationIcon,
  NodeInternalReviewIcon,
  NodePassedIcon,
  NodeReviewIcon,
  ToolAudioIcon,
  ToolImageIcon,
  ToolPointCloudIcon,
  ToolTextIcon,
} from '../../icons';
import { cx } from '../../utils/cx';
import type { LabelCurrentNode, LabelNodeStatus, LabelProps, LabelToolType } from './interface';
import './label.css';

const NODE_STATUS_TEXT: Record<LabelNodeStatus, string> = {
  active: '进行中',
  'not-started': '未开始',
  completed: '已完成',
  paused: '已暂停',
  ended: '已结束',
};

// prop value → CSS modifier, icon, default text
const CURRENT_NODE: Record<LabelCurrentNode, { cls: string; Icon: ComponentType; text: string }> = {
  annotation: { cls: 'annotation', Icon: NodeAnnotationIcon, text: '标注' },
  'internal-review': { cls: 'internal', Icon: NodeInternalReviewIcon, text: '标注内审' },
  review: { cls: 'review', Icon: NodeReviewIcon, text: '审核' },
  acceptance: { cls: 'acceptance', Icon: NodeAcceptanceIcon, text: '验收' },
  passed: { cls: 'passed', Icon: NodePassedIcon, text: '合格' },
};

const TOOL_TYPE: Record<LabelToolType, { cls: string; Icon: ComponentType; text: string }> = {
  image: { cls: 'image', Icon: ToolImageIcon, text: '图像' },
  text: { cls: 'text', Icon: ToolTextIcon, text: '文本' },
  audio: { cls: 'audio', Icon: ToolAudioIcon, text: '音频' },
  'point-cloud': { cls: 'pointcloud', Icon: ToolPointCloudIcon, text: '点云3D' },
};

/** Table Label (Figma 2850:48564): status / current node / tool type / text content. */
export const Label = forwardRef<HTMLSpanElement, LabelProps>(function Label(props, ref) {
  const { type, status, className, children, ...rest } = props;

  if (type === 'node-status') {
    return (
      <span ref={ref} className={cx('m-label', `m-label--${status}`, className)} {...rest}>
        <span className="m-label__dot" />
        {children ?? NODE_STATUS_TEXT[status]}
      </span>
    );
  }

  if (type === 'current-node') {
    const { cls, Icon, text } = CURRENT_NODE[status];
    return (
      <span ref={ref} className={cx('m-label', `m-label--${cls}`, className)} {...rest}>
        <span className="m-label__nodeicon">
          <Icon />
        </span>
        {children ?? text}
      </span>
    );
  }

  if (type === 'tool-type') {
    const { cls, Icon, text } = TOOL_TYPE[status];
    return (
      <span ref={ref} className={cx('m-pill', `m-pill--${cls}`, className)} {...rest}>
        <span className="m-pill__icon">
          <Icon />
        </span>
        {children ?? text}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      className={cx(status === 'label' ? 'm-pill m-pill--textlabel' : 'm-label m-label--text', className)}
      {...rest}
    >
      {children}
    </span>
  );
});
