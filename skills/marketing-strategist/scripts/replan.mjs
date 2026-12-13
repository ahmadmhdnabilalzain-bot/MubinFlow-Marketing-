// Replan a slipping plan by value per remaining day. Usage:
//   node replan.mjs plan.json
// plan.json: { "daysLeft": 20, "items": [ { "name", "value",
//   "banked", "effort", "spent", "closes", "weekly" } ] }
// value and banked in AED, effort and spent in days, closes is the
// last day (from today) the item can still be done, weekly is the
// AED a week lost while it waits. Spent effort is sunk: it never
// enters the rate.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const r2 = (x) => Math.round(x * 100) / 100;

function row(it) {
  const valueLeft = Math.max(0, it.value - (it.banked || 0));
  const effortLeft = Math.max(0, it.effort - (it.spent || 0));
  const rate = effortLeft > 0 ? valueLeft / effortLeft : 0;
  return {
    name: it.name,
    valueLeft,
    effortLeft,
    rate: r2(rate),
    wrongRate: r2(it.value / it.effort),
    closes: it.closes ?? null,
    weekly: it.weekly ?? null,
  };
}

const byOrder = (a, b) => {
  const wa = a.closes !== null;
  const wb = b.closes !== null;
  if (wa !== wb) return wa ? -1 : 1;
  if (wa && a.closes !== b.closes) return a.closes - b.closes;
  return b.rate - a.rate;
};

export function replan({ items, daysLeft }) {
  const rows = items.map(row).sort(byOrder);
  let day = 0;
  rows.forEach((x) => {
    x.start = day;
    day += x.effortLeft;
    x.end = day;
    x.fits = x.effortLeft === 0 || x.end <= daysLeft;
    x.weeklyCost = x.fits ? 0 : (x.weekly ?? null);
    const lower = rows.filter((y) => y.rate > 0 && y.rate < x.rate)
      .map((y) => y.rate);
    x.stopDays = lower.length ? r2(x.valueLeft / Math.max(...lower)) : null;
    x.windowMissed = x.closes !== null && x.end > x.closes;
  });
  return { rows, total: day, overrun: Math.max(0, day - daysLeft) };
}

function main(file) {
  const out = replan(JSON.parse(fs.readFileSync(file, 'utf8')));
  for (const x of out.rows) {
    console.log(`${x.name}: rate ${x.rate}/day (wrong ${x.wrongRate}),`
      + ` days ${x.start}-${x.end}, ${x.fits ? 'fits' : 'DOES NOT FIT'}`
      + `${x.windowMissed ? ', WINDOW MISSED' : ''}`
      + `${x.stopDays !== null ? `, stop past ${x.stopDays} days` : ''}`);
  }
  console.log(`total ${out.total} days, overrun ${out.overrun} days`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main(process.argv[2]);
}
