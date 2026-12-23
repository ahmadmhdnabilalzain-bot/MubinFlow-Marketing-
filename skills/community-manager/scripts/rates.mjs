#!/usr/bin/env node
// Arithmetic for the community manager: cover, project, sample.
// Run: node rates.mjs cover --hours 4,4,4,4,4,4,0 --events 7-9
//        [--handling 6] [--seat 40]
//      node rates.mjs project --rate 14 --hours 9
//      node rates.mjs sample --hit 9 --of 60 --volume 600
import { pathToFileURL } from 'node:url';

const WEEK = 168;

export function range(text) {
  const parts = String(text).split('-').map(Number);
  if (parts.some((n) => !Number.isFinite(n))) {
    throw new Error(`not a number or range: ${text}`);
  }
  return [parts[0], parts[parts.length - 1]];
}

export function cover({ dayHours, events, handling, seat = 40 }) {
  const onDuty = dayHours.reduce((a, b) => a + b, 0);
  const off = WEEK - onDuty;
  const offShare = off / WEEK;
  const expected = events.map((n) => Math.round(n * offShare));
  const out = { onDuty, off, offShare, expected };
  if (handling !== undefined) out.seats = Math.ceil(handling / seat);
  return out;
}

export function project({ rate, hours }) {
  if (rate < 0 || hours < 0) throw new Error('rate and hours are not negative');
  return { expected: Math.round(rate * hours) };
}

// Wilson interval at 95 per cent; the sample is the whole evidence.
export function sample({ hit, of, volume }) {
  if (of <= 0 || hit < 0 || hit > of) throw new Error('hit must be 0..of');
  const z = 1.96;
  const p = hit / of;
  const d = 1 + (z * z) / of;
  const mid = (p + (z * z) / (2 * of)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / of
    + (z * z) / (4 * of * of))) / d;
  const lo = Math.max(0, mid - half);
  const hi = Math.min(1, mid + half);
  return {
    share: p,
    interval: [lo, hi],
    estimate: Math.round(p * volume),
    estimateRange: [Math.round(lo * volume), Math.round(hi * volume)],
  };
}

function flags(argv) {
  const f = {};
  for (let i = 0; i < argv.length; i += 2) f[argv[i].slice(2)] = argv[i + 1];
  return f;
}

export function run(cmd, argv) {
  const f = flags(argv);
  if (cmd === 'cover') {
    return cover({
      dayHours: f.hours.split(',').map(Number),
      events: range(f.events),
      handling: f.handling === undefined ? undefined : Number(f.handling),
      seat: f.seat === undefined ? 40 : Number(f.seat),
    });
  }
  if (cmd === 'project') {
    return project({ rate: Number(f.rate), hours: Number(f.hours) });
  }
  if (cmd === 'sample') {
    return sample({ hit: Number(f.hit), of: Number(f.of),
      volume: Number(f.volume) });
  }
  throw new Error('use: cover, project or sample');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    console.log(JSON.stringify(run(process.argv[2], process.argv.slice(3)),
      null, 2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
