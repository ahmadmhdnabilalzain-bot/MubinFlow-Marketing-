// Live run of the watermark on a real picture (LEDGER 4kv, 4kg).
// node lab/visual-flow/watermark-run.mjs > lab/visual-flow/watermark/output.txt
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makePreview, readMark } from '../../tools/lib/watermark.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const out = path.join(here, 'watermark');
const sharp = createRequire(path.join(root,
  'packages/asset-pipe/package.json'))('sharp');
const PIC = path.join(root, 'docs/references/owner-heroes/owner-r1.jpg');
const PY = process.env.PYTHON ?? 'python3';
const say = (s = '') => console.log(s);

const jobs = ['C-0042-J007', 'C-0042-J008'];
const files = {};
say('## 1 two previews of one picture, for two jobs');
for (const j of jobs) {
  const r = await makePreview(PIC, j);
  files[j] = path.join(out, `preview-${j}.jpg`);
  fs.writeFileSync(files[j], r.jpeg);
  say(`${j}: ${r.width}x${r.height}, ${r.copies} copies, ${r.jpeg.length} bytes`);
}
const [a, b] = await Promise.all(jobs.map((j) => sharp(files[j]).raw()
  .toBuffer()));
let differ = 0;
for (let i = 0; i < a.length; i += 3) if (Math.abs(a[i] - b[i]) > 12) differ++;
say(`pixels that differ between the two previews: `
  + `${(100 * differ / (a.length / 3)).toFixed(1)} per cent (visible marks differ)`);

say('\n## 2 the reader, after a re-save and after a 50 per cent resize');
for (const j of jobs) {
  const resave = await sharp(files[j]).jpeg({ quality: 60 }).toBuffer();
  const half = await sharp(files[j]).resize({ width: 800 })
    .jpeg({ quality: 80 }).toBuffer();
  say(`${j}: as made -> ${await readMark(files[j])}; `
    + `re-saved q60 -> ${await readMark(resave)}; `
    + `half size -> ${await readMark(half)}`);
}
say('\n## 3 an attempt to remove the visible mark (OpenCV inpaint)');
const r = spawnSync(PY, [path.join(here, 'remover.py'), files[jobs[0]],
  path.join(out, 'removal-attempt.jpg'), path.join(out, 'removal-mask.png')],
{ encoding: 'utf8' });
say((r.stdout || r.stderr).trim());
if (r.status === 0) {
  const found = await readMark(path.join(out, 'removal-attempt.jpg'));
  say(`the reader on the cleaned copy -> ${found}`);
}
