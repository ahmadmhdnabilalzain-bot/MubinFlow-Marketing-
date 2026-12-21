// Live proof of cm-vb-puppet (closes t25): a five-layer figure waves and
// nods for 72 frames through the real studio renderer.
// Run from packages/studio with the family listed in families/index.ts:
//   npx tsx ../../lab/cap-map/video-b/cm-vb-puppet/run.mts
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { FIGURE } from
  '../../../../packages/studio/src/families/puppet/cases';
import { renderFile } from '../../../../packages/studio/src/render';
import { renderStill } from '../../../../packages/studio/src/still';

const HERE = import.meta.dirname;
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const FRAMES = 72;
const out = path.join(HERE, 'out');
fs.mkdirSync(out, { recursive: true });
const comp = {
  canvas: { width: 1080, height: 1920, fps: 24, frames: FRAMES },
  safe: SAFE, fonts: [{ id: 'plex', lang: 'en', weight: 400, scale: 1,
    file: path.join(HERE, '../../../../packages/studio/assets/fonts',
      'IBMPlexSans-Regular.woff2') }], sources: [], cues: [],
  tracks: [{ id: 'fig', clips: [{ id: 'figure', component: 'puppet',
    from: 0, to: FRAMES - 1, layer: 1,
    props: { rig: JSON.stringify(FIGURE), motion: 'wave-nod' } }] }],
};
const file = path.join(out, 'figure.json');
fs.writeFileSync(file, JSON.stringify(comp));
const mp4 = path.join(out, 'figure.mp4');
const r = await renderFile(file, mp4, { skipMeasure: false });
console.log(`${r.frames} frames, ${r.bytes} bytes, ${r.seconds}s`);
for (const f of [0, 14, 30, 44, 71]) {
  fs.writeFileSync(path.join(out, `f${String(f).padStart(2, '0')}.png`),
    await renderStill(file, f));
}
const pick = [0, 14, 30, 44, 71].map((n) => `eq(n\\,${n})`).join('+');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf',
  `select='${pick}',scale=270:480,tile=5x1`, '-frames:v', '1',
  path.join(out, 'sheet.png')]);
