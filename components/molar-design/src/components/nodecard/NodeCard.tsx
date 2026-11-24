import { Children, Fragment, forwardRef, isValidElement, type ComponentType } from 'react';
import {
  NodeCardAcceptanceIcon,
  NodeCardAnnotationIcon,
  NodeCardInternalReviewIcon,
  NodeCardReviewIcon,
  TrashSmallIcon,
  UserIcon,
} from '../../icons';
import { cx } from '../../utils/cx';
import type { NodeCardIconProps, NodeCardProps, NodeCardType, NodeFlowProps } from './interface';
import './nodecard.css';

// prop value → CSS modifier, glyph
const ICON: Record<NodeCardType, { cls: string; Glyph: ComponentType }> = {
  annotation: { cls: 'annotation', Glyph: NodeCardAnnotationIcon },
  'internal-review': { cls: 'internal', Glyph: NodeCardInternalReviewIcon },
  review: { cls: 'review', Glyph: NodeCardReviewIcon },
  acceptance: { cls: 'acceptance', Glyph: NodeCardAcceptanceIcon },
};

/** Node Card icon (Figma 2046:4582): 20×20 r6 soft tile, 12px glyph in the status color. */
export const NodeCardIcon = forwardRef<HTMLSpanElement, NodeCardIconProps>(function NodeCardIcon(
  { type, className, ...rest },
  ref,
) {
  const { cls, Glyph } = ICON[type];
  return (
    <span ref={ref} className={cx('m-node-icon', `m-node-icon--${cls}`, className)} {...rest}>
      <Glyph />
    </span>
  );
});

/** Node Card (Figma 2073:5449): Editable 160×78 or compact 84×42 start / end card. */
export const NodeCard = forwardRef<HTMLDivElement, NodeCardProps>(function NodeCard(props, ref) {
  if (props.compact) {
    const { compact: _compact, name, selected, readOnly, className, ...rest } = props;
    return (
      <div
        ref={ref}
        className={cx('m-node', 'm-node--compact', selected && 'is-selected', readOnly && 'is-readonly', className)}
        {...rest}
      >
        {name}
      </div>
    );
  }

  const {
    compact: _compact,
    type,
    name,
    team = '暂无团队',
    selected,
    readOnly,
    onDelete,
    deleteLabel = '删除节点',
    className,
    ...rest
  } = props;
  return (
    <div
      ref={ref}
      className={cx('m-node', selected && 'is-selected', readOnly && 'is-readonly', className)}
      {...rest}
    >
      <div className="m-node__head">
        <div className="m-node__title">
          <NodeCardIcon type={type} />
          <span className="m-node__name">{name}</span>
        </div>
        {onDelete && (
          <button
            type="button"
            className="m-node__del"
            aria-label={deleteLabel}
            title={deleteLabel}
            onClick={(e) => {
              // deleting a card should not also select it
              e.stopPropagation();
              onDelete(e);
            }}
          >
            <span className="m-ic12">
              <TrashSmallIcon />
            </span>
          </button>
        )}
      </div>
      <div className="m-node__foot">
        <span className="m-node__user">
          <UserIcon />
        </span>
        {team}
      </div>
    </div>
  );
});

/** Vertical node flow: children stacked and joined by 60px connectors with round ports. */
export const NodeFlow = forwardRef<HTMLDivElement, NodeFlowProps>(function NodeFlow({ children, className, ...rest }, ref) {
  const nodes = Children.toArray(children);
  return (
    <div ref={ref} className={cx('m-node-group', className)} {...rest}>
      {nodes.map((node, i) => (
        <Fragment key={isValidElement(node) && node.key != null ? node.key : i}>
          {i > 0 && <div className="m-node-link" aria-hidden />}
          {node}
        </Fragment>
      ))}
    </div>
  );
});
