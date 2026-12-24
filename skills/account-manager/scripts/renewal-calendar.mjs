#!/usr/bin/env node
// Renewal calendar from a contract end date.
// Advice for a CLIENT'S own renewals only; the agency has none (4nr).
// Run: node renewal-calendar.mjs 2027-06-30 [--notice 60]
//        [--blackout 2027-03-08:2027-03-14] [--weekend 5,6]
// Each step is T minus N days. A step on a weekend or in a blackout
// moves to the previous working day, never later. The notice deadline
// (end minus notice days) is shown first and never moved later.
import { fileURLToPath } from 'node:url';

export const STEPS = [
  [120, 'health check'], [90, 'sponsor letter and draft proposal'],
  [75, 'written review'], [60, 'send proposal'],
  [30, 'signature or written extension'],
];

const DAY = 86400000;
const iso = (d) => d.toISOString().slice(0, 10);
const parse = (s) => new Date(`${s}T00:00:00Z`);

function isOff(d, weekend, blackouts) {
  if (weekend.includes(d.getUTCDay())) return true;
  const t = iso(d);
  return blackouts.some(([a, b]) => t >= a && t <= b);
}

export function renewalCalendar(end, opts = {}) {
  const { notice = 0, weekend = [6, 0], blackouts = [] } = opts;
  const endDate = parse(end);
  if (Number.isNaN(endDate.getTime())) throw new Error(`bad date ${end}`);
  const steps = STEPS.map(([n, what]) => {
    let d = new Date(endDate.getTime() - n * DAY);
    let guard = 0;
    while (isOff(d, weekend, blackouts) && guard++ < 60) {
      d = new Date(d.getTime() - DAY);
    }
    return { days: n, what, date: iso(d) };
  });
  const deadline = iso(new Date(endDate.getTime() - notice * DAY));
  const late = steps.filter((s) => notice && s.date > deadline);
  return { end, notice, deadline: notice ? deadline : null, steps, late };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const get = (k) => a.includes(k) ? a[a.indexOf(k) + 1] : null;
  const r = renewalCalendar(a[0], {
    notice: Number(get('--notice') || 0),
    weekend: (get('--weekend') || '6,0').split(',').map(Number),
    blackouts: a.flatMap((x, i) => x === '--blackout'
      ? [a[i + 1].split(':')] : []),
  });
  if (r.deadline) console.log(`notice deadline ${r.deadline}`);
  for (const s of r.steps) console.log(`T-${s.days} ${s.date} ${s.what}`);
  for (const s of r.late) {
    console.log(`WARN T-${s.days} ${s.date} falls after the notice deadline`);
  }
}
