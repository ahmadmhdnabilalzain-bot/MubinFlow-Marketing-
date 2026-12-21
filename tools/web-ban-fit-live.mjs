// Free proof of W-GAP-BAN-FIT-A: the electric and text-glyph blocks,
// placed as the stand-in order's concept says, assembled and measured
// in headless Chromium (1440 and 390 wide, normal and reduced motion).
// No model call, no order, no cost. Numbers only; no look is judged.
//   node --import tsx tools/web-ban-fit-live.mjs <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { mountOf, pageOf, FILES } from './live/web-capc-wire/mounts.mjs';
import { SETS } from './live/web-orders/sets.mjs';
import { measure } from './live/web-assemble/measure.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/reach/ban-fit/run');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const say = (s) => process.stdout.write(`${s}\n`);
const ids = SETS.fit.blocks;
say(`order set fit: ${ids.join(', ')}`);
const html = pageOf([], ids.map((id) => mountOf(id)).join('\n'));
const dir = path.join(out, 'build');
fs.mkdirSync(dir, { recursive: true });
const r = await assemble(html, { dir, files: FILES });
say(`assemble ok: ${r.ok}; blocks: ${r.blocks.length}; runtime gzip: `
  + `${r.runtime.gzip}`);
if (!r.ok) { say(JSON.stringify(r.faults)); process.exit(1); }
fs.writeFileSync(path.join(dir, 'index.html'), r.html);
await measure(dir, path.join(out, 'shots'), say);
