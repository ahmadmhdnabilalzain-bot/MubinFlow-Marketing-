#!/usr/bin/env node
// Prices lines by kind: sheet x 5, generated (cost / 0.9) x 5,
// shoot + 20%, pass-through at cost. Usage: price-lines.mjs lines.json
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const round = (n) => Math.round(n * 100) / 100;
const RULES = {
  sheet: (l) => l.cost * 5,
  generated: (l) => (l.cost / 0.9) * 5,
  shoot: (l) => l.cost * 1.2,
  'pass-through': (l) => l.cost,
};

export function priceLines(lines) {
  const byKind = {};
  const priced = lines.map((l) => {
    const rule = RULES[l.kind];
    if (!rule) throw new Error(`unknown kind "${l.kind}" on ${l.name}`);
    const price = round(rule({ ...l, cost: l.cost * (l.qty ?? 1) }));
    byKind[l.kind] = round((byKind[l.kind] ?? 0) + price);
    return { name: l.name, kind: l.kind, price };
  });
  const total = round(priced.reduce((s, l) => s + l.price, 0));
  return { lines: priced, byKind, total };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: price-lines.mjs lines.json');
    process.exit(2);
  }
  const out = priceLines(JSON.parse(fs.readFileSync(file, 'utf8')));
  console.log(JSON.stringify(out, null, 2));
}
