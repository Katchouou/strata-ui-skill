import type { HTMLAttributes, MediaHTMLAttributes, ReactNode, Ref } from 'react';

/** audio = volume + reset buttons; video = volume + repeat + fullscreen, the picture above the controls. */
export type AVPlayerType = 'audio' | 'video';

export interface AVPlayerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onEnded'> {
  /** Default `'audio'`. */
  type?: AVPlayerType;
  /** Component name in the header, e.g. `Audio_1`. */
  name: ReactNode;
  /** 展示标题: show the name row above the player. Default `true`. */
  showName?: boolean;
  /**
   * Fill the parent slot (ToolCanvas preview): no fixed width, no outer strokes, the name row keeps
   * its bottom line; audio content is 237 high (Figma Component Preview), video sizes to the picture.
   */
  fill?: boolean;
  /** Media URL. */
  src?: string;
  /** Video still shown before playback. */
  poster?: string;
  /** Speed menu choices. Default `[0.5, 0.75, 1, 1.25, 1.5, 2]`. */
  speeds?: number[];
  /** Controlled playback rate. */
  speed?: number;
  /** Uncontrolled initial playback rate. Default `1`. */
  defaultSpeed?: number;
  onSpeedChange?: (speed: number) => void;
  /** Controlled repeat (video ⟳1 button). */
  loop?: boolean;
  defaultLoop?: boolean;
  onLoopChange?: (loop: boolean) => void;
  /** Controlled mute (🔊 button). */
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  autoPlay?: boolean;
  /** Time text. Default `"3.25 / 12s"` (current with 2 decimals / whole-second duration). */
  formatTime?: (current: number, duration: number) => ReactNode;
  /** Fired when playback starts or stops. */
  onPlayingChange?: (playing: boolean) => void;
  /** Fired while playing and after every seek, in seconds. */
  onTimeChange?: (time: number) => void;
  onEnded?: () => void;
  /** Ref to the underlying `<audio>` / `<video>`, for programmatic control. */
  mediaRef?: Ref<HTMLMediaElement>;
  /** Extra attributes for the `<audio>` / `<video>` (preload, crossOrigin …). */
  mediaProps?: MediaHTMLAttributes<HTMLMediaElement>;
}
