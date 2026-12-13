#!/usr/bin/env node
// Hours fit: node hours-fit.mjs <plan.json>
// {"start":"2027-03-01T09:00","tasks":[{"name":"QC","hours":2}],
//  "windows":[{"date":"2027-03-01","open":"10:00","close":"12:00"}]}
// Fills the windows in order; prints the earliest finish or the fail.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const mins = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const clock = (m) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60)
    .padStart(2, '0')}`;

export function hoursFit(p) {
  const startDay = p.start.slice(0, 10);
  const startMin = mins(p.start.slice(11));
  let need = p.tasks.reduce((a, t) => a + t.hours, 0) * 60;
  const total = need;
  const open = [...p.windows].sort((a, b) =>
    (a.date + a.open).localeCompare(b.date + b.open));
  let hoursOpen = 0;
  for (const w of open) {
    let from = mins(w.open);
    if (w.date < startDay || mins(w.close) <= from) continue;
    if (w.date === startDay) from = Math.max(from, startMin);
    const room = mins(w.close) - from;
    if (room <= 0) continue;
    hoursOpen += room;
    if (need <= room) {
      return { ok: true, finish: `${w.date} ${clock(from + need)}`,
        hoursOpen: hoursOpen / 60, needed: total / 60 };
    }
    need -= room;
  }
  return { ok: false, short: need / 60, hoursOpen: hoursOpen / 60,
    needed: total / 60 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: hours-fit.mjs plan.json');
    process.exit(2);
  }
  const r = hoursFit(JSON.parse(fs.readFileSync(file, 'utf8')));
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
}
