// Individuals (XmR) chart for agency measures: limits from a baseline,
// two Western Electric signals, and Cpk against a limit. See library/l5/.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

export function limits(baseline) {
  if (baseline.length < 8) throw new Error('need at least 8 baseline points');
  const mr = baseline.slice(1).map((x, i) => Math.abs(x - baseline[i]));
  const centre = mean(baseline);
  const mrBar = mean(mr);
  return { centre, mrBar, ucl: centre + 2.66 * mrBar,
    lcl: centre - 2.66 * mrBar, mrUcl: 3.267 * mrBar };
}

export function runRules(values, l) {
  const signals = [];
  values.forEach((v, i) => {
    if (v > l.ucl || v < l.lcl) signals.push({ i, rule: 'beyond limit' });
  });
  let run = 0; let side = 0;
  values.forEach((v, i) => {
    const s = Math.sign(v - l.centre);
    run = s !== 0 && s === side ? run + 1 : (s === 0 ? 0 : 1);
    side = s;
    if (run === 8) signals.push({ i, rule: 'eight on one side' });
  });
  return signals.sort((a, b) => a.i - b.i);
}

export function cpk(values, limit, kind = 'upper') {
  const m = mean(values);
  const sd = Math.sqrt(values.reduce((s, x) => s + (x - m) ** 2, 0)
    / (values.length - 1));
  if (sd === 0) return Infinity;
  return kind === 'upper' ? (limit - m) / (3 * sd) : (m - limit) / (3 * sd);
}

export function check({ baseline, values, specUpper }) {
  const l = limits(baseline);
  const signals = runRules(values, l);
  const out = { limits: l, signals };
  if (specUpper !== undefined) out.cpk = cpk(baseline, specUpper);
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const r = check(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
  const f = (x) => x.toFixed(2);
  console.log(`centre ${f(r.limits.centre)} UCL ${f(r.limits.ucl)} `
    + `LCL ${f(r.limits.lcl)}`);
  for (const s of r.signals) console.log(`signal at ${s.i}: ${s.rule}`);
  if (r.cpk !== undefined) console.log(`Cpk ${f(r.cpk)}`);
}
