// 13-week cash model: weekly in and out, closing balance, floor check.
// Usage: node cash-13-week.mjs plan.json   (see library/g12/cash-model.md)
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export function cash13({ opening, weeks, floor = 0 }) {
  const n = 13;
  const rows = [];
  let bal = opening;
  for (let i = 0; i < n; i++) {
    const w = weeks[i] ?? { in: 0, out: 0 };
    const start = bal;
    bal = start + w.in - w.out;
    rows.push({ week: i + 1, start, in: w.in, out: w.out, close: bal });
  }
  const min = rows.reduce((m, r) => (r.close < m.close ? r : m), rows[0]);
  const breach = rows.find((r) => r.close < floor) ?? null;
  return { rows, min: min.close, minWeek: min.week,
    breachWeek: breach ? breach.week : null,
    gap: breach ? floor - min.close : 0 };
}

export function weekOfDue(startDate, dueDate) {
  const ms = Date.parse(dueDate) - Date.parse(startDate);
  const w = Math.floor(ms / (7 * 86400000)) + 1;
  return w < 1 ? 1 : w > 13 ? null : w;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const r = cash13(plan);
  for (const x of r.rows) {
    console.log(`W${x.week} ${x.start} +${x.in} -${x.out} = ${x.close}`);
  }
  console.log(r.breachWeek
    ? `FLOOR BREACH week ${r.breachWeek}: lowest ${r.min} in week `
      + `${r.minWeek}, gap ${r.gap}`
    : `OK: lowest ${r.min} in week ${r.minWeek}`);
}
