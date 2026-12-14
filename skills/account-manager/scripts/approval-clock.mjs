#!/usr/bin/env node
// Lists overdue steps of a crisis desk's approvals clock.
//   node approval-clock.mjs --start 14:00 --now 15:20
//        [--acknowledged 14:10] [--draft 14:40] [--approved 15:05]
//        [--update 15:30]
// Times are HH:MM on the same day. Starting limits [judgment]:
// acknowledge 15 min, draft 45, approval 60, then an update every 60.
import { pathToFileURL } from 'node:url';

const mins = (t, name) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(t));
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) {
    throw new Error(`bad ${name}: ${t}`);
  }
  return Number(m[1]) * 60 + Number(m[2]);
};

const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:`
  + String(m % 60).padStart(2, '0');

const STEPS = [['acknowledged', 15], ['draft', 45], ['approved', 60]];

export function clock(a) {
  const start = mins(a.start, 'start');
  const now = mins(a.now, 'now');
  if (now < start) throw new Error('now is before start');
  const overdue = [];
  for (const [k, limit] of STEPS) {
    const at = a[k] === undefined ? null : mins(a[k], k);
    if (at !== null && at < start) throw new Error(`${k} before start`);
    const late = at === null ? now - start - limit : at - start - limit;
    if (late > 0) {
      overdue.push(`${k}: ${at === null ? 'not done' : 'done'},`
        + ` ${late} min late`);
    }
  }
  const last = a.update === undefined ? null : mins(a.update, 'update');
  const base = last ?? (a.approved ? mins(a.approved, 'approved') : null);
  if (base !== null && now - base > 60) {
    overdue.push(`update: last at ${hhmm(base)},`
      + ` ${now - base - 60} min late`);
  }
  return { elapsed: now - start, overdue };
}

export function run(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    a[argv[i].replace(/^--/, '')] = argv[i + 1];
  }
  return clock(a);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const r = run(process.argv.slice(2));
    console.log(`elapsed ${r.elapsed} min`);
    for (const o of r.overdue) console.log(`overdue ${o}`);
    if (!r.overdue.length) console.log('on time');
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
