// The frame function: composition and frame number in, nodes out.
// Used by the page and by tests that need no browser.
import { componentOf } from './registry';
import { resolveProps } from './component';
import type { Composition } from './schema';
import type { Ctx, FontRef, SourceInfo, StudioNode } from './node';
import type { BoxEffect } from './box';
import { boxesAt, joinsAt } from './scenefx';

export interface Prepared {
  composition: Composition;
  sources: Record<string, SourceInfo>;
  derived: Record<string, number>;
}

export interface Layer {
  clipId: string;
  layer: number;
  nodes: StudioNode[];
  /** What the camera and joins do to this clip's box. */
  box?: BoxEffect;
}

/** Layers of nodes a join draws above every clip. */
const OVER = 100000;

export const fontRefs = (c: Composition): FontRef[] =>
  c.fonts.map((f) => ({ id: f.id, lang: f.lang, weight: f.weight,
    file: f.file, scale: f.scale }));

export type Measure = Ctx['measure'];

/** Layer order: explicit layer, then track order, then clip order. */
export function orderedClips(c: Composition) {
  const all = c.tracks.flatMap((t, ti) => t.clips.map((clip, ci) => ({
    clip, layer: clip.layer ?? ti, ti, ci })));
  return all.sort((a, b) => a.layer - b.layer || a.ti - b.ti || a.ci - b.ci)
    .map((x) => x.clip);
}

/** Whether a clip is on screen at a (possibly fractional) frame. A
 * shutter sample belongs to the whole frame it rounds to, so a hard cut
 * stays a cut and is never averaged with the empty frame beside it. */
export function clipLive(from: number, to: number, frame: number): boolean {
  const f = Math.round(frame);
  return f >= from && f <= to;
}

export function sceneAt(
  pre: Prepared, frame: number, measure: Measure,
): Layer[] {
  const c = pre.composition;
  const fonts = fontRefs(c);
  const out: Layer[] = [];
  const boxes = boxesAt(c, frame);
  orderedClips(c).forEach((clip, z) => {
    if (!clipLive(clip.from, clip.to, frame)) return;
    const own = Math.min(Math.max(frame, clip.from), clip.to);
    const def = componentOf(clip.component);
    if (!def) throw new Error(`unknown component "${clip.component}"`);
    const ctx: Ctx = { clipId: clip.id,
      frame: own - clip.from + clip.preroll,
      length: clip.to - clip.from + 1 + clip.preroll, fps: c.canvas.fps,
      canvas: c.canvas, safe: c.safe, fonts, sources: pre.sources,
      derived: pre.derived, measure };
    const props = resolveProps(def, clip.props);
    const box = boxes.get(clip.id);
    out.push({ clipId: clip.id, layer: z, nodes: def.render(props, ctx),
      ...(box ? { box } : {}) });
  });
  joinsAt(c, frame).over.forEach((o, i) => out.push({
    clipId: o.id, layer: OVER + i, nodes: o.nodes }));
  return out;
}
