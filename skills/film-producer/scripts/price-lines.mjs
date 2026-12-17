#!/usr/bin/env node
// Prices lines by kind: an item of ours (sheet, generated) is sold at
// the owner's price, given on the line, never cost x a number (4ml); a
// generated line shows its cost as cost / 0.9; outside talent and
// shoot lines are their price + 20% (4hp); pass-through at cost.
// Usage: price-lines.mjs lines.json
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const round = (n) => Math.round(n * 100) / 100;
const owner = (l) => {
  if (!(l.price > 0)) {
    throw new Error(`${l.name}: no price: the owner sets it`);
  }
  return l.price;
};
const RULES = {
  sheet: (l) => owner(l),
  generated: (l) => owner(l),
  shoot: (l) => l.cost * 1.2,
  'pass-through': (l) => l.cost,
};

export function priceLines(lines) {
  const byKind = {};
  const priced = lines.map((l) => {
    const rule = RULES[l.kind];
    if (!rule) throw new Error(`unknown kind "${l.kind}" on ${l.name}`);
    const qty = l.qty ?? 1;
    const cost = l.kind === 'generated' ? (l.cost / 0.9) * qty
      : l.cost * qty;
    const price = round(rule({ ...l, cost: l.cost * qty }));
    byKind[l.kind] = round((byKind[l.kind] ?? 0) + price);
    return { name: l.name, kind: l.kind, cost: round(cost), price,
      flag: cost * 2 > price };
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
