#!/usr/bin/env node
// Can a date be promised? Checks hours against load.
//   node capacity-check.mjs --need 40 --avail 60 --booked 30
//        [--buffer 20] [--people 2] [--clientDays 3]
//   need: hours of work; avail: hours free in the window across the
//   named people; booked: hours already booked in that window;
//   buffer: per cent added to need; clientDays: days the client owes.
// Starting rules [judgment]: over 85 per cent load leaves no slack.
import { pathToFileURL } from 'node:url';

const num = (v, name) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`bad ${name}: ${v}`);
  return n;
};

export function capacity({ need, avail, booked, buffer = 20,
  clientDays = 0 }) {
  need = num(need, 'need');
  avail = num(avail, 'avail');
  booked = num(booked, 'booked');
  buffer = num(buffer, 'buffer');
  clientDays = num(clientDays, 'clientDays');
  if (avail === 0) throw new Error('avail must be above zero');
  if (booked > avail) throw new Error('booked exceeds available');
  const padded = Math.round(need * (1 + buffer / 100) * 10) / 10;
  const free = avail - booked;
  const loadAfter = Math.round(((booked + padded) / avail) * 1000) / 10;
  const out = { padded, free, loadAfter, verdict: 'promise', notes: [] };
  if (padded > free) {
    out.verdict = 'refuse or cut scope';
    out.notes.push(`short by ${Math.round((padded - free) * 10) / 10} h`);
  } else if (loadAfter > 85) {
    out.verdict = 'promise with a condition';
    out.notes.push('load above 85 per cent: no slack for a revision');
  }
  if (clientDays > 0) {
    out.notes.push(`date moves day for day if the client is ${clientDays}`
      + ' days late');
  }
  return out;
}

export function run(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    a[argv[i].replace(/^--/, '')] = argv[i + 1];
  }
  return capacity(a);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const r = run(process.argv.slice(2));
    console.log(`${r.verdict}: need ${r.padded} h, free ${r.free} h,`
      + ` load after ${r.loadAfter}%`);
    for (const n of r.notes) console.log(`- ${n}`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
