// Live proof of cm-vb-geo-motion: a Dubai to Abu Dhabi route and a
// globe with three arcs, 90 frames each, through the family's own
// components, rasterised by packages/vector-kit renderPng (read only).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolveProps } from '../../../../packages/studio/src/component';
import {
  geoGlobe, geoRoute,
} from '../../../../packages/studio/src/families/geo';
import { renderPng } from '../../../../packages/vector-kit/src/render';
import type { StudioNode } from '../../../../packages/studio/src/node';

const OUT = new URL('./frames/', import.meta.url).pathname;
const FRAMES = 90;
const ctx = (frame: number) => ({ clipId: 'c', frame,
  length: FRAMES, fps: 30, canvas: { width: 1080, height: 1920 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 },
  fonts: [{ id: 'f', lang: 'en', weight: 700, file: 'f.woff2', scale: 1 },
    { id: 'a', lang: 'ar', weight: 700, file: 'a.woff2', scale: 1 }],
  sources: {}, derived: {}, measure: (t: string) => t.length * 24 }) as never;

function svgOf(n: StudioNode): string {
  if (n.tag === 'span' || n.tag === 'div') return '';
  const a = Object.entries(n.attrs ?? {}).map(([k, v]) => `${k}="${v}"`);
  const kids = (n.children ?? []).map(svgOf).join('');
  return `<${n.tag} ${a.join(' ')}>${kids}</${n.tag}>`;
}
const walk = (n: StudioNode[], f: (q: StudioNode) => void): void =>
  n.forEach((q) => { f(q); walk(q.children ?? [], f); });

async function run(name: string, def: typeof geoRoute,
  given: Record<string, unknown>): Promise<string[]> {
  const props = resolveProps(def, given) as never;
  mkdirSync(join(OUT, name), { recursive: true });
  const seen: string[] = [];
  const log: string[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const nodes = def.render(props, ctx(f)) as StudioNode[];
    const body = nodes.map(svgOf).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 `
      + `1920"><rect width="1080" height="1920" fill="#0f1b2d"/>${body}</svg>`;
    const id = `f${String(f).padStart(2, '0')}`;
    writeFileSync(join(OUT, name, `${id}.svg`), svg);
    writeFileSync(join(OUT, name, `${id}.png`),
      (await renderPng(svg, 540, '#0f1b2d')).png);
    seen.push(svg);
    const t: string[] = [];
    walk(nodes, (q) => { if (q.text) t.push(`${q.text}/${q.dir}`); });
    let drawn = 0;
    walk(nodes, (q) => { if (/^(route|arc-\d)$/.test(q.key)) {
      drawn += Number(String(q.attrs?.['stroke-dasharray']).split(' ')[0]);
    } });
    log.push(`${id} bytes=${svg.length} drawn=${drawn.toFixed(1)} `
      + `labels=${t.join('|')}`);
  }
  const moved = seen.filter((s, i) => i > 0 && s !== seen[i - 1]).length;
  writeFileSync(join(OUT, name, 'frames.log'), `${log.join('\n')}\n`);
  return [`${name}: frames ${seen.length}, ${moved} of ${FRAMES - 1} `
    + `steps changed the picture`];
}

const ARCS = 'dubai>abu-dhabi, dubai>ras-al-khaimah, dubai>fujairah';
const out = [
  ...await run('route-en', geoRoute, { from: 'dubai', to: 'abu-dhabi' }),
  ...await run('route-ar', geoRoute,
    { from: 'dubai', to: 'abu-dhabi', lang: 'ar' }),
  ...await run('globe-en', geoGlobe, { arcs: ARCS }),
  ...await run('globe-ar', geoGlobe, { arcs: ARCS, lang: 'ar' }),
];
console.log(out.join('\n'));
