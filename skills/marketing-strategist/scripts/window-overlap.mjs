// Calendar shift check: days per month inside a moving window, this
// year against last. Usage:
//   node window-overlap.mjs <thisStart> <thisEnd> <lastStart> <lastEnd>
// Dates are YYYY-MM-DD, both ends included. Also prints the change.
import { pathToFileURL } from 'node:url';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug',
  'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = 86400000;

function perMonth(start, end) {
  const out = new Map();
  const s = Date.parse(`${start}T00:00:00Z`);
  const e = Date.parse(`${end}T00:00:00Z`);
  if (!(e >= s)) throw new Error('end is before start');
  for (let t = s; t <= e; t += DAY) {
    const m = new Date(t).getUTCMonth();
    out.set(m, (out.get(m) || 0) + 1);
  }
  return out;
}

export function overlap(thisWin, lastWin) {
  const a = perMonth(thisWin.start, thisWin.end);
  const b = perMonth(lastWin.start, lastWin.end);
  const months = [...a.keys()];
  for (const m of b.keys()) if (!months.includes(m)) months.push(m);
  const rows = months.map((m) => ({
    month: MON[m],
    thisYear: a.get(m) || 0,
    lastYear: b.get(m) || 0,
    change: (a.get(m) || 0) - (b.get(m) || 0),
  }));
  const sum = (k) => rows.reduce((t, r) => t + r[k], 0);
  return { rows, totalThis: sum('thisYear'), totalLast: sum('lastYear') };
}

// Re-weight last year's phasing shares by this year's change in days.
export function reweight(shares, rows) {
  const out = {};
  for (const r of rows) {
    const s = shares[r.month];
    if (s === undefined) continue;
    if (r.lastYear === 0) {
      out[r.month] = { factor: null, share: null,
        note: 'no days last year: set by hand' };
      continue;
    }
    const factor = Math.round(r.thisYear / r.lastYear * 1000) / 1000;
    out[r.month] = { factor, share: Math.round(s * factor * 10000) / 10000 };
  }
  return out;
}

function main(a) {
  const r = overlap({ start: a[0], end: a[1] }, { start: a[2], end: a[3] });
  for (const x of r.rows) {
    console.log(`${x.month}: this ${x.thisYear}, last ${x.lastYear},`
      + ` change ${x.change > 0 ? '+' : ''}${x.change}`);
  }
  console.log(`window days: this ${r.totalThis}, last ${r.totalLast}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main(process.argv.slice(2));
}
