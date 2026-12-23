// The frame-rate rule in a running scene (rule 5ai): when the screen
// gives under 30 frames a second, draw fewer pixels until it holds.
// The limit comes from the one home of the rule.
import { CLASSES } from "../../../../tools/lib/frame-rate.mjs";

const WINDOW = 45;        // frames read before a verdict
const SLOW_MS = 1000 / CLASSES.animation.min + 1;
const STEP = 0.75;        // each step down keeps this share per side
const FLOOR = 0.25;       // never under a quarter of the side
const STALL_MS = 500;     // a hidden tab or a stall is not a rate

export type Pace = {
  /** The share of each side to draw; 1 until the scene steps down. */
  scale: () => number;
  /** Feed every animation frame's time; true when it stepped down. */
  frame: (now: number) => boolean;
};

export function pace(): Pace {
  let scale = 1, last = 0, sum = 0, n = 0;
  return {
    scale: () => scale,
    frame: (now) => {
      const dt = last ? now - last : 0;
      last = now;
      if (dt <= 0 || dt > STALL_MS) return false;
      sum += dt; n++;
      if (n < WINDOW) return false;
      const slow = sum / n > SLOW_MS;
      sum = 0; n = 0;
      if (!slow || scale <= FLOOR) return false;
      scale = Math.max(FLOOR, scale * STEP);
      return true;
    },
  };
}
