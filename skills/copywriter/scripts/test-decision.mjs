#!/usr/bin/env node
// Lift, 95% interval and ship / keep / inside-noise for a two-arm test.
// Arms are [successes, trials]. minLift is the break-even lift in points.
import { fileURLToPath } from 'node:url';

const Z = 1.96;

export function decide({ control, variant, minLift }) {
  const [xc, nc] = control;
  const [xv, nv] = variant;
  const pc = xc / nc;
  const pv = xv / nv;
  const se = Math.sqrt((pc * (1 - pc)) / nc + (pv * (1 - pv)) / nv);
  const lift = (pv - pc) * 100;
  const lo = lift - Z * se * 100;
  const hi = lift + Z * se * 100;
  let verdict = 'inside-noise';
  if (lo >= minLift) verdict = 'ship';
  else if (hi < minLift) verdict = 'keep-control';
  return { lift, lo, hi, minLift, verdict };
}

export function revenuePerClick({ clicks, revenue }) {
  return clicks > 0 ? revenue / clicks : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const input = JSON.parse(process.argv[2] ?? '{}');
  const r = decide(input);
  const f = (n) => n.toFixed(2);
  console.log(`lift ${f(r.lift)} points, 95% interval ${f(r.lo)} to ` +
    `${f(r.hi)}, break-even ${f(r.minLift)}: ${r.verdict}`);
}
