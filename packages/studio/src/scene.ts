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
    clip, key: (clip.layer ?? ti) * 10000 + ti * 100 + ci })));
  return all.sort((a, b) => a.key - b.key).map((x) => x.clip);
}

export function sceneAt(
  pre: Prepared, frame: number, measure: Measure,
): Layer[] {
  const c = pre.composition;
  const fonts = fontRefs(c);
  const out: Layer[] = [];
  const boxes = boxesAt(c, frame);
  orderedClips(c).forEach((clip, z) => {
    if (frame < clip.from || frame > clip.to) return;
    const def = componentOf(clip.component);
    if (!def) throw new Error(`unknown component "${clip.component}"`);
    const ctx: Ctx = { clipId: clip.id,
      frame: frame - clip.from + clip.preroll,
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
