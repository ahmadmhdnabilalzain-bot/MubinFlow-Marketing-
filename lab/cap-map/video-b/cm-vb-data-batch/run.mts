// Live proof of cm-vb-data-batch (closes t24). Real code: the batch
// module fills one 3 s template with five fictional UAE customer rows
// and the studio renderer captures and encodes each one.
//   cd packages/studio && npx tsx ../../lab/cap-map/video-b/\
//     cm-vb-data-batch/run.mts
import fs from 'node:fs';
import path from 'node:path';
import { runBatch } from '../../../../packages/studio/src/batch';

const HERE = import.meta.dirname;
const out = path.join(HERE, 'out');
fs.rmSync(out, { recursive: true, force: true });
const rows = JSON.parse(fs.readFileSync(path.join(HERE, 'rows.json'),
  'utf8'));
const t0 = Date.now();
const { manifest, manifestFile } = await runBatch({
  templateFile: path.join(HERE, 'template.json'), rows, outDir: out });
for (const r of manifest.rows) {
  console.log(`${r.id}: ${r.status} ${r.frames ?? '-'} frames `
    + `${r.bytes ?? '-'} bytes ${r.seconds ?? '-'} s ${r.error ?? ''}`);
}
console.log(`total ${manifest.total} done ${manifest.done} refused `
  + `${manifest.refused} failed ${manifest.failed} in `
  + `${((Date.now() - t0) / 1000).toFixed(1)} s`);
console.log(`manifest ${path.relative(HERE, manifestFile)}`);

// A second batch with one row missing its city: it is refused in
// words, the other two are still made, the manifest lists all three.
const out2 = path.join(HERE, 'out-refusal');
fs.rmSync(out2, { recursive: true, force: true });
const { city: _gone, ...short } = rows[1];
const two = await runBatch({
  templateFile: path.join(HERE, 'template.json'),
  rows: [rows[0], { ...short, id: 'no-city' }, rows[4]], outDir: out2 });
for (const r of two.manifest.rows) {
  console.log(`refusal batch ${r.id}: ${r.status} ${r.error ?? ''}`);
}
