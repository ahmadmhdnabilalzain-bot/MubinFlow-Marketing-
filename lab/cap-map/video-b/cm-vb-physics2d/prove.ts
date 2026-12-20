// Live proof of cm-vb-physics2d: ten icons drop and stack, 90 frames,
// through the component's own render; files the bake and the frames.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolveProps } from '../../../../packages/studio/src/component';
import { physics2d } from '../../../../packages/studio/src/families/physics2d';
import { bake, engineReady, stats } from '../../../../packages/studio/src/families/physics2d/bake';
import { configOf } from '../../../../packages/studio/src/families/physics2d';
import { renderPng } from '../../../../packages/vector-kit/src/render';
import type { StudioNode } from '../../../../packages/studio/src/node';

const OUT = new URL('./frames/', import.meta.url).pathname;
const props = resolveProps(physics2d, { count: 10, seed: 7, bin: 0.3 }) as never;
const ctx = (frame: number) => ({ clipId: 'c', frame, length: 90, fps: 30,
  canvas: { width: 1080, height: 1920, fps: 30, frames: 90 },
  safe: { top: 269, bottom: 220, left: 65, right: 65 }, fonts: [],
  sources: {}, derived: {}, measure: () => 0 }) as never;

function svgOf(n: StudioNode): string {
  const a = Object.entries(n.attrs ?? {}).map(([k, v]) => `${k}="${v}"`);
  const kids = (n.children ?? []).map(svgOf).join('');
  return `<${n.tag} ${a.join(' ')}>${kids}</${n.tag}>`;
}

await engineReady;
mkdirSync(OUT, { recursive: true });
const b = bake(configOf(props, ctx(0)));
writeFileSync(new URL('./bake.json', import.meta.url).pathname,
  JSON.stringify({ key: b.key, specs: b.specs, poses: b.poses }));
for (let f = 0; f < 90; f++) {
  const art = (physics2d.render(props, ctx(f)) as StudioNode[])[0]!;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 `
    + `1920">${(art.children ?? []).map(svgOf).join('')}</svg>`;
  writeFileSync(join(OUT, `f-${String(f).padStart(3, '0')}.png`),
    (await renderPng(svg, 540, '#f5f1e8')).png);
}
const last = b.poses[89]!;
const speed = b.poses[89]!.map((q, i) => Math.hypot(q.x - b.poses[84]![i]!.x,
  q.y - b.poses[84]![i]!.y));
console.log(JSON.stringify({ bakeRuns: stats.runs, bodies: last.length,
  allBelowTop: last.every((q) => q.y > 0),
  lowestY: Math.round(Math.max(...last.map((q) => q.y))),
  highestRestY: Math.round(Math.min(...last.map((q) => q.y))),
  maxMovePx84to89: +Math.max(...speed).toFixed(2) }));
