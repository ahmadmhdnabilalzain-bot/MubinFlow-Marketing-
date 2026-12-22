// The client's own app, drawn flat and large: a phone outline, the claim
// by name and where it stands. A status track, not a list of features.
import { pose, ramp, snap, type Mat, type Pt } from './geom';
import { circle, roundRect, shape, words, type Item } from './items';
import { textWidth } from './widths';
import type { Face } from './types';

export interface AppLook { paper: string; ink: string; accent: string;
  face: Face }

const fit = (t: string, face: Face, size: number, wide: number): number =>
  Math.min(size, (wide * 100) / textWidth(t, face, 100));

function track(k: AppLook, steps: string[], x: number, y: number,
  g: number, at: number): Item[] {
  return steps.flatMap((s, i) => {
    const last = i === steps.length - 1;
    const on = snap(g, at + i * 15, 12);
    if (g < at + i * 15) return [];
    const cy = y + i * 270;
    const size = fit(s, k.face, last ? 120 : 96, 520);
    const beat = last ? 1 + 0.18 * Math.abs(Math.sin((g - at) / 9)) : 1;
    const dot = shape(`step-dot${i}`, 'app', circle(54), { fill: last
      ? k.accent : k.paper }, pose(x, cy, 0, on * beat));
    const tick: Pt[] = [[-20, 0], [-5, 16], [22, -16]];
    const link = i ? [shape(`link${i}`, 'app', [[-7, -218], [7, -218],
      [7, -58], [-7, -58]], { fill: k.paper, opacity: 0.5 }, pose(x, cy))]
      : [];
    return [...link, dot, ...(last ? [] : [shape(`tick${i}`, 'app', tick,
      { stroke: k.ink, sw: 12 }, pose(x, cy), false)]),
    words(`step${i}`, 'app', s, { face: k.face, size, fill: last ? k.accent
      : k.paper, anchor: 'start', opacity: on }, pose(x + 100,
      cy + size * 0.34))];
  });
}

/** The phone, standing at (cx, cy): 860 by 1000, its top at cy - 500. */
export function app(k: AppLook, title: string, steps: string[], cx: number,
  cy: number, g: number, at: number): Item[] {
  const body = shape('phone', 'app', roundRect(860, 1000, 120),
    { fill: k.ink, stroke: k.paper, sw: 20 }, pose(cx, cy));
  const t = ramp(g, at - 8, 12);
  const size = fit(title, k.face, 150, 720);
  const head = shape('band', 'app', roundRect(780, 300, 60), { fill: k.paper,
    opacity: t }, pose(cx, cy - 290));
  const scan = shape('scan', 'app', roundRect(190, 18, 9), { fill: k.accent,
    opacity: 0.8 }, pose(cx - 250 + ((g * 14) % 500), cy + 420));
  return [body, head, words('app-title', 'app', title,
    { face: k.face, size, fill: k.ink, opacity: t },
    pose(cx, cy - 240 + (1 - t) * 60)),
  ...track(k, steps, cx - 270, cy + 10, g, at), scan];
}
