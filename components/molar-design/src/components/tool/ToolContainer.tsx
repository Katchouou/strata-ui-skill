import { forwardRef } from 'react';
import { ToolCloseIcon, ToolDragIcon } from '../../icons';
import { cx } from '../../utils/cx';
import type { ToolComponentProps, ToolContainerProps, ToolLinkProps, ToolPlacedProps } from './interface';
import { GLYPH, TYPE_SUB } from './shared';
import { ToolTypeIcon } from './Tool';
import './tool.css';

/** 联动 tag (Figma Tool Container set): #006AFF@20% pill · "联动" | type glyph + linked name in #51A2FF. */
export const ToolLink = forwardRef<HTMLButtonElement, ToolLinkProps>(function ToolLink(
  { type, name, label = '联动', className, ...rest },
  ref,
) {
  const Glyph = GLYPH[type];
  return (
    <button ref={ref} type="button" className={cx('m-toolctn__link', className)} {...rest}>
      <span className="m-toolctn__link-label">{label}</span>
      <span className="m-toolctn__link-div" />
      <span className="m-toolctn__link-ref">
        <span className="m-toolctn__link-ic">
          <Glyph />
        </span>
        <span className="m-toolctn__link-name">{name}</span>
      </span>
    </button>
  );
});

/**
 * Tool Container › Component (Figma Tool Container set): one placed tool, 475×180, centered
 * type icon + title / sub, optional 联动 tag. States Rest / Select / Swap / Ghost / Active.
 */
export const ToolComponent = forwardRef<HTMLDivElement, ToolComponentProps>(function ToolComponent(
  {
    type,
    name,
    sub,
    link,
    state = 'rest',
    showName = false,
    emptyText = '空容器，拖组件到此处',
    fill = false,
    className,
    ...rest
  },
  ref,
) {
  const named = showName && !!type;
  const NameGlyph = type ? GLYPH[type] : null;
  return (
    <div
      ref={ref}
      className={cx(
        'm-toolctn',
        state !== 'rest' && `m-toolctn--${state}`,
        fill && 'm-toolctn--fill',
        named && 'm-toolctn--named',
        className,
      )}
      {...rest}
    >
      {named && NameGlyph && (
        <div className="m-toolctn__name">
          <span className="m-toolctn__name-ic">
            <NameGlyph />
          </span>
          <span className="m-toolctn__name-text">{name}</span>
        </div>
      )}
      {type ? (
        <>
          <div className="m-toolctn__tool">
            <ToolTypeIcon type={type} />
            <div className="m-toolctn__tool-meta">
              <span className="m-toolctn__tool-title">{name}</span>
              <span className="m-toolctn__tool-sub">{sub ?? TYPE_SUB[type]}</span>
            </div>
          </div>
          {link && <ToolLink {...link} />}
        </>
      ) : (
        <span className="m-toolctn__empty">{emptyText}</span>
      )}
    </div>
  );
});

/** Tool Container › Container (Figma Tool Container set): r8 box = #242628 header (drag ≡ + name + ×) + #0B0D0E body. */
export const ToolContainer = forwardRef<HTMLDivElement, ToolContainerProps>(function ToolContainer(
  { name, selected = false, onClose, headerProps, fill = false, className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('m-toolctn-box', selected && 'is-select', fill && 'm-toolctn-box--fill', className)}
      {...rest}
    >
      <div {...headerProps} className={cx('m-toolctn-box__header', headerProps?.className)}>
        <div className="m-toolctn-box__title">
          <span className="m-toolctn-box__drag">
            <ToolDragIcon />
          </span>
          <span className="m-toolctn-box__name">{name}</span>
        </div>
        <button type="button" className="m-toolctn-box__close" aria-label="关闭" onClick={onClose}>
          <ToolCloseIcon />
        </button>
      </div>
      <div className="m-toolctn-box__body">{children}</div>
    </div>
  );
});

/** A placed tool row inside a container body: type icon + title / sub. */
export const ToolPlaced = forwardRef<HTMLDivElement, ToolPlacedProps>(function ToolPlaced(
  { type, name, sub, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx('m-toolplaced', className)} {...rest}>
      <ToolTypeIcon type={type} />
      <div className="m-toolplaced__meta">
        <span className="m-toolplaced__title">{name}</span>
        <span className="m-toolplaced__sub">{sub ?? TYPE_SUB[type]}</span>
      </div>
    </div>
  );
});
