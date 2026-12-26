#!/usr/bin/env node
// Flags per mention: copied, new account, few followers, surge, identical.
// Run: node coordination-flags.mjs input.json
// input: { surge: [startMinute, endMinute], orders: ["order wording"],
//   rows: [{ id, ageDays, followers, minute, text, order }] }
// `order` is true when the account has an order or service on file.
import { pathToFileURL } from 'node:url';

export const NEW_DAYS = 30;
export const FEW_FOLLOWERS = 50;
export const COPY_SHARE = 0.6;

function words(text) {
  return new Set(String(text).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
}

function overlap(a, b) {
  const x = words(a);
  const y = words(b);
  if (x.size === 0 || y.size === 0) return 0;
  let shared = 0;
  for (const w of x) if (y.has(w)) shared += 1;
  return shared / Math.min(x.size, y.size);
}

function same(a, b) {
  return [...words(a)].sort().join(' ') === [...words(b)].sort().join(' ');
}

export function flagRows({ surge, orders = [], rows }) {
  return rows.map((r) => {
    const flags = [];
    const copied = orders.some((o) => overlap(r.text, o) >= COPY_SHARE);
    if (copied && !r.order) flags.push('copied');
    if (r.ageDays < NEW_DAYS) flags.push('new-account');
    if (r.followers < FEW_FOLLOWERS) flags.push('few-followers');
    if (surge && r.minute >= surge[0] && r.minute <= surge[1]) {
      flags.push('in-surge');
    }
    if (rows.some((o) => o.id !== r.id && same(o.text, r.text))) {
      flags.push('identical');
    }
    const coordinated = flags.length >= 2 && !r.order;
    return { id: r.id, flags, class: coordinated ? 'coordinated'
      : (r.order ? 'customer' : 'other') };
  });
}

export function counts(result) {
  const c = { customer: 0, coordinated: 0, other: 0 };
  for (const r of result) c[r.class] += 1;
  return c;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const fs = await import('node:fs');
  const out = flagRows(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
  for (const r of out) console.log(`${r.id}\t${r.class}\t${r.flags.join(',')}`);
  console.log(JSON.stringify(counts(out)));
}
