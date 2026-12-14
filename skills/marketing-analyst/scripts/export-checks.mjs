#!/usr/bin/env node
// Checks a senior analyst runs before trusting a warehouse table.
// usage: node export-checks.mjs gaps|cost|fanout <json>
import { fileURLToPath } from 'node:url';

const dayMs = 86400000;
const iso = (s) => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
const fmt = (t) => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');

// Missing days in a list of events_YYYYMMDD names; intraday names are
// reported apart because they are not final.
export function gaps(names) {
  const days = [];
  const intraday = [];
  for (const n of names) {
    const m = /^events_(intraday_)?(\d{8})$/.exec(n);
    if (!m) throw new Error(`not an export table name: ${n}`);
    (m[1] ? intraday : days).push(m[2]);
  }
  if (!days.length) throw new Error('no daily tables');
  const set = new Set(days);
  const sorted = [...set].sort();
  const missing = [];
  for (let t = iso(sorted[0]); t <= iso(sorted.at(-1)); t += dayMs) {
    if (!set.has(fmt(t))) missing.push(fmt(t));
  }
  return { first: sorted[0], last: sorted.at(-1), missing, intraday };
}

// Bytes from a dry run to a cost and a cap decision. ratePerTiB is read
// from the pricing page on the day; it is never defaulted here.
export function cost(bytes, ratePerTiB, maxBytes) {
  if (!(bytes >= 0) || !(ratePerTiB > 0)) throw new Error('bad input');
  const billed = Math.max(bytes, 10 * 1024 ** 2);
  const tib = billed / 1024 ** 4;
  const overCap = maxBytes != null && billed > maxBytes;
  return { billed, cost: tib * ratePerTiB, overCap };
}

// Fan-out: join keys repeated in the right table multiply left rows.
export function fanout(leftKeys, rightKeys) {
  const count = new Map();
  for (const k of rightKeys) count.set(k, (count.get(k) || 0) + 1);
  const repeated = [...count].filter(([, c]) => c > 1).map(([k]) => k);
  const rows = leftKeys.reduce((s, k) => s + (count.get(k) || 1), 0);
  return { repeated, rows, multiplied: rows > leftKeys.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, raw] = process.argv.slice(2);
  const a = JSON.parse(raw || '{}');
  const fns = {
    gaps: () => gaps(a.names),
    cost: () => cost(a.bytes, a.ratePerTiB, a.maxBytes),
    fanout: () => fanout(a.left, a.right),
  };
  if (!fns[cmd]) {
    console.error('usage: export-checks.mjs gaps|cost|fanout <json>');
    process.exit(2);
  }
  console.log(JSON.stringify(fns[cmd](), null, 2));
}
