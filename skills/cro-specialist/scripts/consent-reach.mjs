// Turns a consent rate into test run time (M14).
// Only consenting visitors can be assigned and measured, so the
// sample grows at visitors x consent rate, not at visitors.
// Usage: node consent-reach.mjs visitors/day consentRate baseline mde
//   baseline = conversion rate (0.03), mde = relative lift (0.15).

import { pathToFileURL } from 'node:url';

const Z = { alpha: 1.959964, power: 0.841621 }; // 95% two-sided, 80%

export function perArm(baseline, relMde) {
  const d = baseline * relMde;
  const p2 = baseline + d;
  const v = baseline * (1 - baseline) + p2 * (1 - p2);
  return Math.ceil(((Z.alpha + Z.power) ** 2 * v) / (d * d));
}

export function consentReach({ visitorsPerDay, consentRate, baseline,
  relMde, maxDays = 56 }) {
  const bad = [visitorsPerDay, consentRate, baseline, relMde]
    .some((x) => !(x > 0));
  if (bad || consentRate > 1 || baseline >= 1) {
    return { ok: false, reason: 'inputs must be positive; rates 0 to 1' };
  }
  const n = perArm(baseline, relMde);
  const daily = visitorsPerDay * consentRate;
  const days = Math.ceil((2 * n) / daily);
  const weeks = Math.ceil(days / 7);
  const ok = weeks * 7 <= maxDays;
  const lowConsent = consentRate < 0.4;
  return {
    ok, perArm: n, consentingPerDay: Math.round(daily), days,
    runWeeks: weeks, lowConsent,
    note: lowConsent
      ? 'consent under 40%: sample selective; use other methods'
      : ok ? 'whole weeks suggested' : `over ${maxDays} days: not run`,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [v, c, b, m] = process.argv.slice(2).map(Number);
  console.log(JSON.stringify(consentReach({ visitorsPerDay: v,
    consentRate: c, baseline: b, relMde: m }), null, 2));
}
