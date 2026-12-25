#!/usr/bin/env node
// Five checks a creative director makes before a craft piece is
// briefed or signed. Run: node craft-checks.mjs <command> ...
//   shotday <shots> <setups> [--perday 10] [--maxshots 4]
//   loudness <measuredLufs> <truePeakDb> [--target -23] [--tol 0.2]
//            [--ceiling -1]
//   flash <flashes> <seconds>
//   legible <distanceM> [--mode glance|read]
//   romi <result> <baseline> <spend> [--adjust 0] [--margin 1]
import { pathToFileURL } from 'node:url';

const num = (v, name) => {
  const n = Number(v);
  if (v === undefined || v === '' || !Number.isFinite(n)) {
    throw new Error(`bad ${name}: ${v}`);
  }
  return n;
};
const r2 = (x) => Math.round(x * 100) / 100;

// Days needed for a shoot, and whether each set-up carries too many shots.
export function shotday(shots, setups, opt = {}) {
  const { perDay = 10, maxShots = 4 } = opt;
  if (shots <= 0 || setups <= 0) throw new Error('shots and setups > 0');
  if (setups > shots) throw new Error('more set-ups than shots');
  const days = Math.ceil(setups / perDay);
  const per = shots / setups;
  return { days, shotsPerSetup: r2(per), overloaded: per > maxShots,
    lastDaySetups: setups - (days - 1) * perDay };
}

// Gain to reach the target loudness, and whether the peak allows it.
// EBU R 128 (2023): 0.2 LU for QC meter error; 1.0 LU only where the
// target is not practical (live), so pass --tol 1 for live.
export function loudness(lufs, peak, opt = {}) {
  const { target = -23, tol = 0.2, ceiling = -1 } = opt;
  const gain = r2(target - lufs);
  const newPeak = r2(peak + gain);
  return { gainDb: gain, withinTolerance: Math.abs(gain) <= tol,
    newPeakDb: newPeak, peakOk: newPeak <= ceiling,
    needsLimiter: newPeak > ceiling };
}

// Three flashes in any one second is the limit (WCAG 2.3.1).
export function flash(flashes, seconds) {
  if (seconds <= 0) throw new Error('seconds > 0');
  const perSecond = r2(flashes / seconds);
  return { perSecond, ok: perSecond <= 3 };
}

// Capital height for a sign: distance / 100 glance, / 250 sustained.
// Shop, site and vehicle signs need at least 25 mm per 3 m (8 mm/m).
export function legible(distanceM, mode = 'glance') {
  if (distanceM <= 0) throw new Error('distance > 0');
  const k = mode === 'read' ? 250 : mode === 'glance' ? 100 : 0;
  if (!k) throw new Error('mode: glance or read');
  return { mode, capHeightMm: Math.round((distanceM * 1000) / k) };
}

// Incremental result over baseline, less other causes, per unit spend.
export function romi(result, baseline, spend, opt = {}) {
  const { adjust = 0, margin = 1 } = opt;
  if (spend <= 0) throw new Error('spend > 0');
  const incremental = result - baseline - adjust;
  const profit = incremental * margin;
  return { incremental, incrementalValue: profit, romi: r2(profit / spend) };
}

function flags(args) {
  const o = {};
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) o[args[i].slice(2)] = args[++i];
    else rest.push(args[i]);
  }
  return { o, rest };
}

export function run(argv) {
  const [cmd, ...args] = argv;
  const { o, rest } = flags(args);
  const n = (i, name) => num(rest[i], name);
  if (cmd === 'shotday') {
    return shotday(n(0, 'shots'), n(1, 'setups'), {
      perDay: num(o.perday ?? 10, 'perday'),
      maxShots: num(o.maxshots ?? 4, 'maxshots') });
  }
  if (cmd === 'loudness') {
    return loudness(n(0, 'lufs'), n(1, 'peak'), {
      target: num(o.target ?? -23, 'target'),
      tol: num(o.tol ?? 0.2, 'tol'),
      ceiling: num(o.ceiling ?? -1, 'ceiling') });
  }
  if (cmd === 'flash') return flash(n(0, 'flashes'), n(1, 'seconds'));
  if (cmd === 'legible') return legible(n(0, 'distance'), o.mode);
  if (cmd === 'romi') {
    return romi(n(0, 'result'), n(1, 'baseline'), n(2, 'spend'), {
      adjust: num(o.adjust ?? 0, 'adjust'),
      margin: num(o.margin ?? 1, 'margin') });
  }
  throw new Error('commands: shotday, loudness, flash, legible, romi');
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(run(process.argv.slice(2)), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
