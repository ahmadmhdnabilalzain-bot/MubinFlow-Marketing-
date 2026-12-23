// Live check of the pin label that is wider than the safe zone: it must
// be centred in the zone and shrunk to fit, not pushed to the edge. Real
// validation, real render, real fonts; then the white ink is measured in
// the rendered frame. Needs out/clip.mp4 from run.mts. Run from
// packages/studio:
//   npx tsx ../../lab/cap-map/video-b/cm-vb-track/label-fit.mts
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateComposition, format } from
  '../../../../packages/studio/src/validate';
import { renderFile } from '../../../../packages/studio/src/render';

const HERE = import.meta.dirname;
const STUDIO = path.resolve(HERE, '../../../../packages/studio');
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const TEXT = 'Jumeirah Beach Residence walk, Dubai Marina promenade';
const font = (id: string, w: number, file: string) => ({ id, lang: 'en',
  weight: w, scale: 1, file: path.join(STUDIO, 'assets/fonts', file) });

function composition(x: number) {
  const track = JSON.stringify({ width: 1080, height: 1920, fps: 30,
    points: [[x, 900], [x, 900], [x, 900]] });
  return { canvas: { width: 1080, height: 1920, fps: 30, frames: 3 },
    safe: SAFE,
    fonts: [font('plex', 400, 'IBMPlexSans-Regular.woff2'),
      font('plex', 700, 'IBMPlexSans-Bold.woff2')],
    sources: [{ id: 'street', kind: 'footage',
      path: path.join(HERE, 'out', 'clip.mp4') }],
    tracks: [{ id: 'under', clips: [{ id: 'under', component: 'picture',
      from: 0, to: 2, layer: 0, props: { source: 'street', push: 1 } }] },
    { id: 'pin', clips: [{ id: 'pin', component: 'track-pin', from: 0,
      to: 2, layer: 5, props: { text: { text: TEXT, lang: 'en' }, track,
        dot: false, dy: 0 } }] }], cues: [] };
}

/** Columns holding near-white pixels in the label's rows, frame 1. */
function inkColumns(mp4: string): [number, number] {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', mp4, '-vf',
    'select=eq(n\\,1)', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt',
    'rgb24', '-'], { maxBuffer: 1 << 28 });
  let lo = 1080;
  let hi = -1;
  for (let y = 700; y < 1100; y += 1) {
    for (let x = 0; x < 1080; x += 1) {
      const i = (y * 1080 + x) * 3;
      if ((raw[i] ?? 0) > 235 && (raw[i + 1] ?? 0) > 235
        && (raw[i + 2] ?? 0) > 235) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
    }
  }
  return [lo, hi];
}

for (const x of [2, 540, 1078]) {
  const comp = composition(x);
  const v = validateComposition(comp);
  if (!v.ok) {
    console.log(`point x=${x}: refused`);
    for (const r of v.refusals) console.log(`  ${format(r)}`);
    continue;
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pin-'));
  const file = path.join(dir, 'c.json');
  fs.writeFileSync(file, JSON.stringify(comp));
  await renderFile(file, path.join(dir, 'o.mp4'), { skipMeasure: false });
  const [lo, hi] = inkColumns(path.join(dir, 'o.mp4'));
  console.log(`point x=${x}: ink columns ${lo}..${hi} of 1080 (safe `
    + `${SAFE.left}..${1080 - SAFE.right}), centre ${(lo + hi) / 2}`);
}
