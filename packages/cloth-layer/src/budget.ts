// The frame budget of the live sheet. The processor fills every pixel,
// so a device that cannot keep up gets fewer of them, then a still.

/** A frame's drawing may take this long before it counts as slow. */
export const SLOW_MS = 24;
const RUN = 8, STEP = 0.7, FLOOR = 0.4;

export interface Quality {
  /** Share of the canvas's side the sheet is drawn at. */
  scale(): number;
  /** Takes one frame's drawing time; true once nothing smaller is left. */
  spent(ms: number): boolean;
}

export function quality(): Quality {
  let scale = 1, slow = 0;
  return { scale: () => scale,
    spent(ms) {
      slow = ms > SLOW_MS ? slow + 1 : 0;
      if (slow < RUN) return false;
      slow = 0;
      if (scale * STEP < FLOOR) return true;
      scale *= STEP;
      return false;
    } };
}
