// Runs a composition's finish steps on one output frame (a PNG).
import { FINISHES } from './registry';
import { resolveFinishProps, seedOf } from './finish';
import { decodePng, encodePng, fromLinear, toLinear } from './pngcodec';
import type { Composition } from './schema';

/** Steps active on a frame, in the order the composition lists them. */
export function stepsAt(c: Composition, frame: number) {
  return c.finish.filter((s) => frame >= (s.from ?? 0)
    && frame <= (s.to ?? c.canvas.frames - 1));
}

/** The frame after the finish chain. With no step active the PNG is
 * returned untouched: nothing is decoded or encoded. */
export function finishFrame(c: Composition, frame: number, png: Buffer)
  : Buffer {
  const steps = stepsAt(c, frame);
  if (steps.length === 0) return png;
  let img = toLinear(decodePng(png));
  for (const s of steps) {
    const def = FINISHES[s.kind];
    if (!def) throw new Error(`unknown finish kind "${s.kind}"`);
    img = def.apply(img, resolveFinishProps(def, s.props), {
      frame, canvas: c.canvas, fps: c.canvas.fps, seed: seedOf(s.id) });
  }
  return encodePng(fromLinear(img));
}
