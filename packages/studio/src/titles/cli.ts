// tsx src/titles/cli.ts <orders.json> <out folder>
// orders.json: one order or a list of them (see order.ts).
import fs from 'node:fs';
import { makeTitle } from './make';
import type { TitleOrder } from './order';

const [file, out] = process.argv.slice(2);
if (!file || !out) throw new Error('usage: cli.ts <orders.json> <out>');
const read = JSON.parse(fs.readFileSync(file, 'utf8')) as
  TitleOrder | TitleOrder[];
for (const order of Array.isArray(read) ? read : [read]) {
  const t0 = Date.now();
  const made = await makeTitle(order, out);
  console.log(JSON.stringify({ ...made,
    took: Math.round((Date.now() - t0) / 1000) }));
}
