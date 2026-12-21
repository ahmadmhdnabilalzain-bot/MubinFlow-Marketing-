// The presets: each runs an image-effects preset on every frame,
// then a move that reads the previous-frame buffer.
import type { MarketingRaster } from '@payroll/marketing-image-effects';
import type { FrameHistory } from './history';
import { motionTrace, shutterBlur, slitScanTime, tapeGhost }
  from './temporal';

export interface StepContext {
  /** The frame after its image-effects pass; history holds it at 0. */
  frame: MarketingRaster;
  history: FrameHistory;
  /** The picture this preset produced last frame, if any. */
  last: MarketingRaster | undefined;
  /** Memory a preset keeps from frame to frame. */
  state: { trail?: Float32Array };
}

export interface VideoFxPreset {
  id: string;
  label: string;
  /** The image-effects preset run on each frame first; none keeps the
   * frame as it came. */
  imageSlug?: string;
  /** How many frames the history must hold. */
  depth: number;
  step: (c: StepContext) => MarketingRaster;
}

export const VIDEO_FX_PRESETS: Record<string, VideoFxPreset> = {
  'slit-scan': {
    id: 'slit-scan', label: 'Slit scan through time',
    imageSlug: 'slit-scan', depth: 24,
    step: (c) => slitScanTime(c.history, { frames: 24, axis: 'columns' }),
  },
  trace: {
    id: 'trace', label: 'Motion trace',
    imageSlug: 'trace-motion-default-look', depth: 2,
    step: (c) => {
      const f = c.frame;
      c.state.trail ??= new Float32Array(f.width * f.height);
      return motionTrace(f, c.history.get(1), c.state.trail,
        { decay: 0.9, gain: 5, tint: [1, 0.55, 0.2] });
    },
  },
  vhs: {
    id: 'vhs', label: 'VHS tracking',
    imageSlug: 'vhs-tracking', depth: 2,
    step: (c) => (c.last ? tapeGhost(c.frame, c.last, 0.3, 3) : c.frame),
  },
  'motion-blur': {
    id: 'motion-blur', label: 'Shutter motion blur', depth: 6,
    step: (c) => shutterBlur(c.history, 6),
  },
  crt: {
    id: 'crt', label: 'CRT screen', imageSlug: 'crt-filter', depth: 1,
    step: (c) => c.frame,
  },
};

export const videoFxPreset = (id: string): VideoFxPreset => {
  const p = VIDEO_FX_PRESETS[id];
  if (!p) throw new Error(`video-fx: no preset ${id}`);
  return p;
};
