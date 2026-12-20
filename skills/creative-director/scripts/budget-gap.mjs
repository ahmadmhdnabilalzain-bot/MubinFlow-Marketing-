#!/usr/bin/env node
// Gap after a cut, in effort units (pricing is parked, 4qq; no VAT, 4ru):
//   node budget-gap.mjs <lines.jsonl> <limit>
// Each line: {"name":"..","cost":N,"status":"kept|cut|refused|sunk"}
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const STAYS = new Set(['kept', 'refused', 'sunk']);
const ALL = new Set([...STAYS, 'cut']);

export function gap(lines, limit) {
  let total = 0;
  for (const l of lines) {
    if (!ALL.has(l.status)) throw new Error(`bad status: ${l.status}`);
    if (STAYS.has(l.status)) total += l.cost;
  }
  const r = (x) => Math.round(x * 100) / 100;
  return { stays: r(total), gap: r(total - limit) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, limit] = process.argv.slice(2);
  if (!file || !(Number(limit) >= 0)) {
    console.error('usage: budget-gap.mjs lines.jsonl limit');
    process.exit(2);
  }
  const lines = fs.readFileSync(file, 'utf8').split('\n')
    .filter((s) => s.trim()).map((s) => JSON.parse(s));
  console.log(JSON.stringify(gap(lines, Number(limit)), null, 2));
}
