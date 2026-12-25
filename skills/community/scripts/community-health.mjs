#!/usr/bin/env node
// Four checks to make on a community before a report or a rota.
//   health <members> <active30> <joined30> <activated7> <posts>
//          <memberPosts>      member counts over the last 30 days
//   stickiness <dau> <mau>    daily over monthly active members
//   modload <itemsPerDay> <minutesPerItem> <hoursOpen>
//          [--shift 4] [--cap 1] [--perWeek 3]
//   exposure <hardItemsPerDay> <secondsPerItem> [--cap 30]
// Thresholds are starting points [judgment], never targets.
import { pathToFileURL } from 'node:url';

const num = (v, name) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`bad ${name}: ${v}`);
  return n;
};
const pct = (a, b) => (b === 0 ? 0 : Math.round((a / b) * 1000) / 10);

export function health(m, a30, j30, act7, posts, mPosts) {
  if (a30 > m) throw new Error('active members exceed members');
  if (act7 > j30) throw new Error('activated exceed joined');
  if (mPosts > posts) throw new Error('member posts exceed posts');
  const r = { activePct: pct(a30, m), quietPct: pct(m - a30, m),
    activationPct: pct(act7, j30), memberSharePct: pct(mPosts, posts),
    flags: [] };
  if (j30 > 0 && r.activationPct < 20) r.flags.push('fix the welcome');
  if (posts > 0 && r.memberSharePct < 30) r.flags.push('staff talk alone');
  if (m > 0 && r.quietPct > 80) r.flags.push('mostly quiet');
  return r;
}

export function stickiness(dau, mau) {
  if (mau === 0) throw new Error('mau is zero');
  if (dau > mau) throw new Error('dau exceeds mau');
  const ratio = Math.round((dau / mau) * 1000) / 1000;
  return { ratio, daysPerMonth: Math.round(ratio * 30 * 10) / 10 };
}

export function modload(items, minutes, hoursOpen, o = {}) {
  const { shift = 4, cap = 1, perWeek = 3 } = o;
  if (shift <= 0 || cap <= 0 || perWeek <= 0) throw new Error('bad option');
  const workHours = Math.round((items * minutes) / 60 * 100) / 100;
  const slots = Math.ceil(hoursOpen / shift);
  const byWork = Math.ceil(workHours / cap);
  const byRota = Math.ceil((slots * 7) / perWeek);
  return { workHours, slots, byWork, byRota,
    people: Math.max(byWork, byRota) };
}

export function exposure(items, seconds, o = {}) {
  const { cap = 30 } = o;
  if (cap <= 0) throw new Error('bad cap');
  const minutes = Math.round((items * seconds) / 60 * 10) / 10;
  return { minutes, mods: Math.max(1, Math.ceil(minutes / cap)), cap };
}

function opts(args) {
  const o = {}; const pos = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const k = args[i].slice(2);
      o[k] = num(args[++i], k);
    }
    else pos.push(args[i]);
  }
  return [pos, o];
}

export function run(argv) {
  const [cmd, ...rest] = argv;
  const [p, o] = opts(rest);
  const n = (i) => num(p[i], `arg ${i + 1}`);
  if (cmd === 'health') return health(n(0), n(1), n(2), n(3), n(4), n(5));
  if (cmd === 'stickiness') return stickiness(n(0), n(1));
  if (cmd === 'modload') return modload(n(0), n(1), n(2), o);
  if (cmd === 'exposure') return exposure(n(0), n(1), o);
  throw new Error('commands: health stickiness modload exposure');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { console.log(JSON.stringify(run(process.argv.slice(2)), null, 2)); }
  catch (e) { console.error(e.message); process.exit(1); }
}
