import { forwardRef } from 'react';
import { cx } from '../../utils/cx';
import { AVPlayer } from '../avplayer';
import type { ToolPreviewProps } from './interface';
import { GLYPH } from './shared';
import './tool.css';

/**
 * Component Preview (Figma 2190:27530 · 预览-容器最小高度128，组件96): the name row (type glyph + name,
 * hidden when `showName` is false) over the component's real content. Audio / video render AVPlayer.
 */
export const ToolPreview = forwardRef<HTMLDivElement, ToolPreviewProps>(function ToolPreview(
  { type, name, showName = true, src, imageFit, content, selected = false, fill = false, emptyText = '暂无内容', className, ...rest },
  ref,
) {
  const rootClass = cx('m-toolpv', `m-toolpv--${type}`, fill && 'm-toolpv--fill', selected && 'is-select', className);

  if (type === 'audio' || type === 'video') {
    return (
      <div ref={ref} className={rootClass} {...rest}>
        <AVPlayer type={type} name={name} showName={showName} src={src} fill />
      </div>
    );
  }

  const Glyph = GLYPH[type];
  let body;
  if (type === 'image') {
    body = src ? (
      <img className={cx('m-toolpv__img', imageFit === 'contain' && 'm-toolpv__img--contain')} src={src} alt={typeof name === 'string' ? name : ''} draggable={false} />
    ) : null;
  } else if (type === 'pdf') {
    body = src ? (
      <object className="m-toolpv__pdf" data={src} type="application/pdf" aria-label={typeof name === 'string' ? name : undefined}>
        <a className="m-toolpv__link" href={src} target="_blank" rel="noreferrer">
          打开 PDF
        </a>
      </object>
    ) : null;
  } else {
    body = content != null && content !== '' ? <p className="m-toolpv__text">{content}</p> : null;
  }

  return (
    <div
      ref={ref}
      className={rootClass}
      aria-label={!showName && typeof name === 'string' ? name : undefined}
      {...rest}
    >
      {showName && (
        <div className="m-toolpv__name">
          <span className="m-toolpv__name-ic">
            <Glyph />
          </span>
          <span className="m-toolpv__name-text">{name}</span>
        </div>
      )}
      <div className={cx('m-toolpv__body', `m-toolpv__body--${type}`)}>
        {body ?? <span className="m-toolpv__empty">{emptyText}</span>}
      </div>
    </div>
  );
});
