// Release watch: which dated facts have ended, are about to end, or
// were read too long ago. Rows come from a changelog read on a date.
// Run: node release-watch.mjs <dir> [today=YYYY-MM-DD] [staleDays=30]
// lists every "Verified: YYYY-MM-DD" line older than staleDays.
import fs from 'node:fs';
import path from 'node:path';

const DAY = 86400000;

function toTime(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new RangeError(`bad date ${s}`);
  const t = Date.parse(`${s}T00:00:00Z`);
  if (Number.isNaN(t)) throw new RangeError(`bad date ${s}`);
  return t;
}

export function ageDays(from, today) {
  return Math.round((toTime(today) - toTime(from)) / DAY);
}

// A row: { id, readOn, endsOn? }. endsOn is the day a model, price or
// route stops working (the day itself counts as ended).
export function classify(row, today, { staleDays = 30, soonDays = 30 } = {}) {
  if (row.endsOn) {
    const left = ageDays(today, row.endsOn);
    if (left <= 0) return 'ended';
    if (left <= soonDays) return 'ends-soon';
  }
  return ageDays(row.readOn, today) > staleDays ? 'stale' : 'ok';
}

export function verifiedDates(text) {
  return [...text.matchAll(/^Verified: (\d{4}-\d{2}-\d{2})/gm)]
    .map((m) => m[1]);
}

export function scan(dir, today, staleDays = 30) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...scan(p, today, staleDays));
    else if (e.name.endsWith('.md')) {
      const ds = verifiedDates(fs.readFileSync(p, 'utf8'));
      if (!ds.length) continue;
      const oldest = ds.sort()[0];
      const age = ageDays(oldest, today);
      if (age > staleDays) out.push({ file: p, verified: oldest, age });
    }
  }
  return out.sort((a, b) => b.age - a.age);
}

if (process.argv[1] && process.argv[1].endsWith('release-watch.mjs')) {
  const [dir = '.', today = new Date().toISOString().slice(0, 10), n = 30] =
    process.argv.slice(2);
  for (const r of scan(dir, today, Number(n))) {
    console.log(`${r.age}\t${r.verified}\t${r.file}`);
  }
}
