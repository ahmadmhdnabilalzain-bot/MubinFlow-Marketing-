// node --import tsx tools/live/web-media/smoke.mjs <out> [ids...]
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
const { files } = await putFiles(out);
const r = await assemble(pageOf(ids), { dir: out, files });
if (!r.ok) { console.log('REFUSED', r.faults); process.exit(1); }
fs.writeFileSync(path.join(out, 'index.html'), r.html);
console.log('runtime', JSON.stringify(r.runtime));
await measure(out, path.join(out, 'shots'), (s) => console.log(s));
