// The previous-frame buffer: the last few frames, newest first.
import type { MarketingRaster } from '@payroll/marketing-image-effects';

export class FrameHistory {
  private readonly items: MarketingRaster[] = [];

  constructor(readonly depth: number) {
    if (!Number.isInteger(depth) || depth < 1) {
      throw new Error('video-fx: history depth must be a whole number >= 1');
    }
  }

  push(frame: MarketingRaster): void {
    this.items.unshift(frame);
    if (this.items.length > this.depth) this.items.pop();
  }

  get size(): number { return this.items.length; }

  /** The frame `back` steps ago (0 is the newest); before the clip has
   * that many frames, the oldest one held. */
  get(back: number): MarketingRaster {
    const f = this.items[Math.min(Math.max(0, back), this.items.length - 1)];
    if (!f) throw new Error('video-fx: the history is empty');
    return f;
  }
}
