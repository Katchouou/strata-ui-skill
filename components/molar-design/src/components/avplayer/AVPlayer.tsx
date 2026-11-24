import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from 'react';
import {
  ArrowDownIcon,
  ExpandIcon,
  PauseIcon,
  PlayIcon,
  RepeatIcon,
  VideocamIcon,
  VolumeIcon,
  VolumeMuteIcon,
} from '../../icons';
import { cx } from '../../utils/cx';
import { Dropdown } from '../dropdown';
import type { AVPlayerProps } from './interface';
import './avplayer.css';
import replayIcon from './assets/replay.svg';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SEEK_STEP = 5;

const defaultFormat = (current: number, duration: number) => `${current.toFixed(2)} / ${Math.round(duration)}s`;

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

/** Controlled when `value` is given, otherwise local state. */
function useProp<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState(initial);
  const current = value !== undefined ? value : inner;
  const set = (v: T) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  return [current, set] as const;
}

/**
 * Tool Component Preview — Audio / Video player (Figma 2878:52760): name header + content
 * (#0B0D0E, video picture) + controls row, time and a seekable progress bar. Every control drives
 * a real `<audio>` / `<video>`.
 */
export const AVPlayer = forwardRef<HTMLDivElement, AVPlayerProps>(function AVPlayer(
  {
    type = 'audio',
    name,
    showName = true,
    fill = false,
    src,
    poster,
    speeds = SPEEDS,
    speed: speedProp,
    defaultSpeed = 1,
    onSpeedChange,
    loop: loopProp,
    defaultLoop = false,
    onLoopChange,
    muted: mutedProp,
    defaultMuted = false,
    onMutedChange,
    autoPlay,
    formatTime = defaultFormat,
    onPlayingChange,
    onTimeChange,
    onEnded,
    mediaRef,
    mediaProps,
    className,
    ...rest
  },
  ref,
) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const media = useRef<HTMLMediaElement | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrubbing = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [speed, setSpeed] = useProp(speedProp, defaultSpeed, onSpeedChange);
  const [loop, setLoop] = useProp(loopProp, defaultLoop, onLoopChange);
  const [muted, setMuted] = useProp(mutedProp, defaultMuted, onMutedChange);

  const isVideo = type === 'video';
  const ready = !!src && duration > 0;

  // push state into the element (defaultPlaybackRate survives a new src)
  useEffect(() => {
    const el = media.current;
    if (!el) return;
    el.defaultPlaybackRate = speed;
    el.playbackRate = speed;
  }, [speed, src]);
  useEffect(() => {
    if (media.current) media.current.loop = isVideo && loop;
  }, [loop, isVideo]);
  useEffect(() => {
    if (media.current) media.current.muted = muted;
  }, [muted]);

  // reset the readout when the source changes
  useEffect(() => {
    setCurrent(0);
    setDuration(0);
    setPlaying(false);
  }, [src]);

  // smooth progress while playing (timeupdate alone fires ~4×/s)
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const tick = () => {
      if (media.current && !scrubbing.current) setCurrent(media.current.currentTime);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const seek = (t: number) => {
    const el = media.current;
    if (!el || !ready) return;
    const next = Math.min(Math.max(t, 0), duration);
    el.currentTime = next;
    setCurrent(next);
    onTimeChange?.(next);
  };

  const togglePlay = () => {
    const el = media.current;
    if (!el || !src) return;
    if (el.paused) void el.play().catch(() => setPlaying(false));
    else el.pause();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.().catch(() => undefined);
  };

  const timeAt = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return r.width ? ((clientX - r.left) / r.width) * duration : 0;
  };
  const onBarDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!ready || e.button !== 0) return;
    scrubbing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seek(timeAt(e.clientX));
  };
  const onBarMove = (e: PointerEvent<HTMLDivElement>) => {
    if (scrubbing.current) seek(timeAt(e.clientX));
  };
  const onBarUp = () => {
    scrubbing.current = false;
  };
  const onBarKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const to: Record<string, number> = {
      ArrowLeft: current - SEEK_STEP,
      ArrowDown: current - SEEK_STEP,
      ArrowRight: current + SEEK_STEP,
      ArrowUp: current + SEEK_STEP,
      Home: 0,
      End: duration,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    seek(to[e.key]);
  };

  const pct = duration > 0 ? Math.min(current / duration, 1) * 100 : 0;
  const Media = isVideo ? 'video' : 'audio';
  const NameIcon = isVideo ? VideocamIcon : VolumeIcon;

  return (
    <div
      ref={(el) => {
        rootRef.current = el;
        setRef(ref, el);
      }}
      className={cx(
        'm-avplayer',
        `m-avplayer--${type}`,
        fill && 'm-avplayer--fill',
        !src && 'is-disabled',
        !showName && 'm-avplayer--noname',
        className,
      )}
      aria-label={!showName && typeof name === 'string' ? name : undefined}
      {...rest}
    >
      {showName && (
        <div className="m-avplayer__name">
          <span className="m-avplayer__name-ic">
            <NameIcon />
          </span>
          <span className="m-avplayer__name-text">{name}</span>
        </div>
      )}
      <div className="m-avplayer__content">
        <Media
          {...mediaProps}
          ref={(el: HTMLMediaElement | null) => {
            media.current = el;
            setRef(mediaRef, el);
          }}
          className={isVideo ? 'm-avplayer__media' : undefined}
          src={src}
          poster={isVideo ? poster : undefined}
          autoPlay={autoPlay}
          preload={mediaProps?.preload ?? 'metadata'}
          playsInline
          onClick={isVideo ? togglePlay : undefined}
          onLoadedMetadata={(e) => {
            const el = e.currentTarget;
            setDuration(Number.isFinite(el.duration) ? el.duration : 0);
            el.playbackRate = speed;
            el.muted = muted;
            el.loop = isVideo && loop;
          }}
          onDurationChange={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d)) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            if (scrubbing.current) return;
            setCurrent(e.currentTarget.currentTime);
            onTimeChange?.(e.currentTarget.currentTime);
          }}
          onPlay={() => {
            setPlaying(true);
            onPlayingChange?.(true);
          }}
          onPause={() => {
            setPlaying(false);
            onPlayingChange?.(false);
          }}
          onEnded={() => {
            setPlaying(false);
            onEnded?.();
          }}
        />
        <div className="m-avplayer__settings">
          <div className="m-avplayer__controls">
            <div className="m-avplayer__btns">
              <button
                type="button"
                className="m-avplayer__play"
                aria-label={playing ? '暂停' : '播放'}
                title={playing ? '暂停' : '播放'}
                onClick={togglePlay}
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>
              <button
                type="button"
                className="m-avplayer__ctrl"
                aria-label={muted ? '取消静音' : '静音'}
                title={muted ? '取消静音' : '静音'}
                aria-pressed={muted}
                onClick={() => setMuted(!muted)}
              >
                {muted ? <VolumeMuteIcon /> : <VolumeIcon />}
              </button>
              {isVideo ? (
                <>
                  <button
                    type="button"
                    className={cx('m-avplayer__ctrl', loop && 'is-on')}
                    aria-label="循环播放"
                    title="循环播放"
                    aria-pressed={loop}
                    onClick={() => setLoop(!loop)}
                  >
                    <RepeatIcon />
                  </button>
                  <button
                    type="button"
                    className="m-avplayer__ctrl"
                    aria-label={fullscreen ? '退出全屏' : '全屏'}
                    title={fullscreen ? '退出全屏' : '全屏'}
                    onClick={toggleFullscreen}
                  >
                    <ExpandIcon />
                  </button>
                </>
              ) : (
                <button type="button" className="m-avplayer__ctrl" aria-label="重置" title="重置" onClick={() => seek(0)}>
                  <img src={replayIcon} alt="" draggable={false} />
                </button>
              )}
              <Dropdown
                menu={{
                  mode: 'single',
                  className: 'm-avplayer__speedmenu',
                  selectedKeys: [speed],
                  items: speeds.map((s) => ({ key: s, label: `${s}x` })),
                  onItemClick: (key) => setSpeed(Number(key)),
                }}
              >
                <button type="button" className="m-avplayer__speed" aria-label={`播放速度 ${speed}x`}>
                  {speed}x
                  <ArrowDownIcon />
                </button>
              </Dropdown>
            </div>
            <span className="m-avplayer__time">{formatTime(current, duration)}</span>
          </div>
          <div
            className="m-avplayer__progress"
            role="slider"
            tabIndex={ready ? 0 : -1}
            aria-label="播放进度"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(current)}
            aria-disabled={!ready || undefined}
            onPointerDown={onBarDown}
            onPointerMove={onBarMove}
            onPointerUp={onBarUp}
            onPointerCancel={onBarUp}
            onKeyDown={onBarKey}
          >
            <div ref={trackRef} className="m-avplayer__track">
              <span className="m-avplayer__fill" style={{ width: `${pct}%` }} />
              <span className="m-avplayer__cursor" style={{ left: `min(${pct}%, calc(100% - 2px))` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
