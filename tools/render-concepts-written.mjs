// node tools/render-concepts-written.mjs <order.json> [--out file]
// Renders docs/concepts-written.md from the order's filed
// website-concept record (LEDGER 4xu). Refuses an unfiled record.
import fs from 'node:fs';
import path from 'node:path';
import { renderConceptsWritten } from './lib/concepts-written.mjs';
import { writeAtomic } from './lib/atomic-write.mjs';

const [file, flag, out] = process.argv.slice(2);
if (!file) {
  console.error('usage: render-concepts-written.mjs <order.json> '
    + '[--out file]');
  process.exit(2);
}
const dir = path.dirname(path.resolve(file));
const order = JSON.parse(fs.readFileSync(file, 'utf8'));
const rec = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
  'website-concept.json'), 'utf8'));
if (!order.records?.some((r) => r.artifact === 'website-concept'
  && r.kind === 'make')) {
  console.error('REFUSED: no filed website-concept make record');
  process.exit(1);
}
const to = flag === '--out' ? out
  : path.join(dir, 'docs', 'concepts-written.md');
writeAtomic(to, renderConceptsWritten(rec, order.client));
console.log(`WROTE ${path.relative(process.cwd(), to)}`);
