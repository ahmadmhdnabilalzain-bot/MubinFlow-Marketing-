// The live proof of R2B-media: each media block on its own built page,
// through the assembler, then opened in headless Chromium at 390 and
// 1440 px (normal, reduced motion, no script). Numbers only (4tr).
//   node --import tsx tools/live/web-media/prove.mjs <out-dir> [ids...]
import fs from 'node:fs';
import path from 'node:path';
import { assemble } from '../../lib/web-assemble.mjs';
import { putFiles, pageOf, BLOCKS } from './order.mjs';
import { measure } from '../web-assemble/measure.mjs';

const out = path.resolve(process.argv[2]);
const ids = process.argv.slice(3).length ? process.argv.slice(3)
  : Object.keys(BLOCKS);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const say = (s) => process.stdout.write(`${s}\n`);
const made = path.join(out, '_files');
fs.mkdirSync(made);
const { files } = await putFiles(made);

for (const id of ids) {
  const dir = path.join(out, id);
  const [props] = BLOCKS[id];
  const own = new Set(Object.values(props).filter((v) => files.includes(v)));
  const keep = files.filter((f) => own.has(f) || f === 'media/poster.svg'
    || (id === 'hls-film'
    && f.startsWith('media/film/')) || (/^(post-grade|atmos-hero|portal)/
    .test(id) && f === 'models/box.glb'));
  for (const f of keep) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.copyFileSync(path.join(made, f), path.join(dir, f));
  }
  say(`\n===== ${id} =====`);
  const r = await assemble(pageOf([id]), { dir, files: keep });
  if (!r.ok) { say(`REFUSED: ${r.faults.join(' | ')}`); continue; }
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  say(`runtime ${r.runtime.bytes} bytes, gzip ${r.runtime.gzip}, ${r.runtime
    .hash.slice(0, 22)}...; files placed: ${keep.length}`);
  await measure(dir, path.join(dir, 'shots'), say, { visit: true });
}
