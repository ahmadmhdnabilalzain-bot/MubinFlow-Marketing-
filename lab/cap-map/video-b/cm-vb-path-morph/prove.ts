// Live proof of cm-vb-path-morph: a supplied outline mark morphs to a
// circle and back over 24 frames, through the family's own component.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolveProps } from '../../../../packages/studio/src/component';
import { pathMorph } from '../../../../packages/studio/src/families/path-morph';
import { renderPng } from '../../../../packages/vector-kit/src/render';
import type { StudioNode } from '../../../../packages/studio/src/node';

// A supplied outline mark: a crown over a diamond foot, 120 by 120.
const MARK = 'M0 70 L22 10 L48 45 L60 0 L72 45 L98 10 L120 70 L60 120 Z';
const OUT = new URL('./frames/', import.meta.url).pathname;
const props = resolveProps(pathMorph, { fromPath: MARK, toShape: 'circle',
  duration: 12, back: true, fill: '#c9972e', stroke: '#1b2a41', x: 0.25,
  y: 0.3, w: 0.5, h: 0.4 }) as never;

function svgOf(n: StudioNode): string {
  const a = Object.entries(n.attrs ?? {}).map(([k, v]) => `${k}="${v}"`);
  const kids = (n.children ?? []).map(svgOf).join('');
  return `<${n.tag} ${a.join(' ')}>${kids}</${n.tag}>`;
}

const ctx = (frame: number) => ({ clipId: 'c', frame, length: 25, fps: 30,
  canvas: { width: 1080, height: 1920 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 }, fonts: [],
  sources: {}, derived: {}, measure: () => 0 }) as never;

const lines: string[] = [];
mkdirSync(OUT, { recursive: true });
const ds: string[] = [];
for (let f = 0; f <= 24; f++) {
  const nodes = pathMorph.render(props, ctx(f)) as StudioNode[];
  const art = nodes[0] as StudioNode;
  const body = (art.children ?? []).map(svgOf).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 `
    + `1920">${body}</svg>`;
  const name = `frame-${String(f).padStart(2, '0')}`;
  writeFileSync(join(OUT, `${name}.svg`), svg);
  writeFileSync(join(OUT, `${name}.png`),
    (await renderPng(svg, 480, '#f5f1e8')).png);
  ds.push(svg);
  lines.push(`${name} bytes=${svg.length}`);
}
writeFileSync(new URL('./frames.log', import.meta.url).pathname,
  `${lines.join('\n')}\n`);
const same = ds[0] === ds[24];
const moved = ds.filter((s, i) => i > 0 && s !== ds[i - 1]).length;
console.log(JSON.stringify({ frames: ds.length, firstEqualsLast: same,
  framesThatChanged: moved, middleDiffers: ds[12] !== ds[0] }));
