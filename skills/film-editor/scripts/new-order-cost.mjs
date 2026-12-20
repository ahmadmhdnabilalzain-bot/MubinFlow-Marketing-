#!/usr/bin/env node
// Costs a change call by call, adds the owner's price and dates its
// first preview. Usage: new-order-cost.mjs <lines.json>. Rules: the price
// of the change is the owner's, given as `price` in the file, never
// the cost times a number (4ea, 4ml); a generation line carries cost /
// 0.9 first (4de); pass-through lines are charged at cost; first
// preview at least 5 days before due, the client has 48 hours, silence
// approves (4ft).
import fs from 'node:fs';

const DAY = 86400000;
const day = (s) => Date.parse(`${s}T00:00:00Z`);
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const round = (n) => Math.round(n * 100) / 100;

// The cheaper of singles and every pack, each rounded up to whole packs.
export function lineCost(line) {
  const qty = line.qty ?? 1;
  let best = { cost: qty * line.unit, how: `${qty} singles` };
  for (const p of line.packs || []) {
    const n = Math.ceil(qty / p.size);
    const cost = n * p.price;
    if (cost < best.cost) best = { cost, how: `${n} x pack of ${p.size}` };
  }
  return best;
}

export function priceLine(line) {
  const base = lineCost(line);
  const kind = line.kind || 'cost';
  const cost = kind === 'generation' ? base.cost / 0.9 : base.cost;
  const price = kind === 'passthrough' ? cost : 0;
  return { name: line.name, kind, how: base.how, cost: round(cost),
    price: round(price) };
}

export function previewDate(due, today, prepDays = 0) {
  const latest = day(due) - 5 * DAY;
  const earliest = day(today) + prepDays * DAY;
  const met = earliest <= latest;
  return { latest: iso(latest), earliest: iso(earliest), met,
    approvalBy: iso(earliest + 2 * DAY) };
}

export function order(input) {
  if (!(input.price > 0)) throw new Error('no price: the owner sets it');
  const lines = input.lines.map(priceLine);
  const apart = round(lines.reduce((a, l) => a + l.price, 0));
  const total = round(input.price + apart);
  const cost = round(lines.reduce((a, l) => a + l.cost, 0));
  const date = previewDate(input.due, input.today, input.prepDays || 0);
  return { lines, cost, price: input.price, apart, total,
    margin: round(input.price - (cost - apart)), date };
}

const isMain = process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].split('/').pop());
if (isMain) {
  if (!process.argv[2]) {
    console.error('usage: new-order-cost.mjs <lines.json>');
    process.exit(2);
  }
  const r = order(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
  for (const l of r.lines) {
    console.log(`${l.name} [${l.kind}, ${l.how}]: cost ${l.cost}` +
      (l.kind === 'passthrough' ? ' (charged at cost)' : ''));
  }
  console.log(`cost ${r.cost} AED; owner's price ${r.price} AED, ` +
    `margin ${r.margin} AED`);
  console.log(`new order ${r.total} AED, paid first`);
  const d = r.date;
  console.log(`latest first preview ${d.latest}; earliest ${d.earliest}`);
  if (d.met) console.log(`silence approves 48 hours after the preview`);
  else console.log(`DATE NOT MET: earliest possible is ${d.earliest}`);
  process.exit(d.met ? 0 : 1);
}
