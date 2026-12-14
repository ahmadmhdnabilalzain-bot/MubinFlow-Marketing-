// Season check: which named ranges overlap an offer window. Days are
// inclusive, so ranges that share one day clash.
// Usage: node window-clash.mjs <start> <end> <name:start:end>...
// Dates are YYYY-MM-DD. Exit 0 = no clash, 1 = clash, 2 = bad input.
import { pathToFileURL } from "node:url";

const DAY = 86400000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function day(s) {
  if (!ISO.test(s)) throw new Error(`not YYYY-MM-DD: ${s}`);
  const t = Date.parse(`${s}T00:00:00Z`);
  if (Number.isNaN(t)) throw new Error(`not a date: ${s}`);
  return t;
}

export function parseRange(text) {
  const [name, a, b] = text.split(":");
  if (!name || !a || !b) throw new Error(`want name:start:end: ${text}`);
  return { name, start: day(a), end: day(b) };
}

export function clashes(start, end, ranges) {
  const s = day(start);
  const e = day(end);
  if (e < s) throw new Error("window ends before it starts");
  const out = [];
  for (const r of ranges) {
    if (r.end < r.start) throw new Error(`${r.name} ends before start`);
    const from = Math.max(s, r.start);
    const to = Math.min(e, r.end);
    if (from > to) continue;
    const iso = (t) => new Date(t).toISOString().slice(0, 10);
    out.push({
      name: r.name,
      from: iso(from),
      to: iso(to),
      days: (to - from) / DAY + 1,
    });
  }
  return out;
}

function main(argv) {
  const [start, end, ...rest] = argv;
  try {
    const hits = clashes(start, end, rest.map(parseRange));
    if (!hits.length) return console.log("no clash"), 0;
    for (const h of hits) {
      console.log(`CLASH ${h.name}: ${h.from} to ${h.to} (${h.days} d)`);
    }
    return 1;
  } catch (err) {
    console.error(err.message);
    return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exit(main(process.argv.slice(2)));
}
