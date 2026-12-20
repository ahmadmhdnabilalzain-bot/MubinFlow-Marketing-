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

// Through the real renderer: the same clip as a composition, rendered
// to an mp4 and then to still frames, no mock in between.
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { renderFile } from '../../../../packages/studio/src/render';
import { renderStill } from '../../../../packages/studio/src/still';

const STUDIO = new URL('../../../../packages/studio/', import.meta.url)
  .pathname;
const fontOf = (id: string, lang: string, weight: number, file: string,
  scale = 1) => ({ id, lang, weight, scale,
  file: join(STUDIO, 'assets/fonts', file) });
const comp = {
  canvas: { width: 1080, height: 1920, fps: 30, frames: 25 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 },
  fonts: [fontOf('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
    fontOf('plex', 'en', 700, 'IBMPlexSans-Bold.woff2')],
  sources: [],
  tracks: [{ id: 'mark', clips: [{ id: 'morph', component: 'path-morph',
    from: 0, to: 24, layer: 5, props: { fromPath: MARK,
      toShape: 'circle', duration: 12, back: true, fill: '#c9972e',
      stroke: '#1b2a41', x: 0.25, y: 0.3, w: 0.5, h: 0.4 } }] }],
  cues: [],
};
const RUN = new URL('./run/', import.meta.url).pathname;
mkdirSync(RUN, { recursive: true });
writeFileSync(join(RUN, 'comp.json'), JSON.stringify(comp));
const r = await renderFile(join(RUN, 'comp.json'), join(RUN, 'morph.mp4'),
  { skipMeasure: false });
const stills = await Promise.all([0, 12, 24].map(
  (n) => renderStill(join(RUN, 'comp.json'), n)));
stills.forEach((b, i) => writeFileSync(join(RUN, `still-${i}.png`), b));
const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams',
  'v:0', '-count_frames', '-show_entries', 'stream=nb_read_frames,width,'
  + 'height', '-of', 'csv=p=0', join(RUN, 'morph.mp4')]).toString().trim();
const sameEnds = Buffer.compare(stills[0] as Buffer, stills[2] as Buffer) === 0;
const midDiffers = Buffer.compare(stills[0] as Buffer, stills[1] as Buffer) !== 0;
const line = `renderer: ${r.frames} frames, ${r.bytes} bytes, `
  + `${r.seconds}s; ffprobe ${probe}; mp4 ${statSync(join(RUN,
    'morph.mp4')).size} bytes; frame 0 equals frame 24: ${sameEnds}; `
  + `frame 12 differs from frame 0: ${midDiffers}`;
writeFileSync(join(RUN, 'run.log'), `${line}\n`);
console.log(line);
