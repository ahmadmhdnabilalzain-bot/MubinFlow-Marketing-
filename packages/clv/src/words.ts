// Plain words for a result, so a reader is told what it can and
// cannot support. Never says more than the model shows.
import type { ClvOutput } from "./schema";

const money = (n: number, c: string) =>
  `${c} ${Math.round(n).toLocaleString("en-GB")}`;

const range = (b: { lo: number; hi: number }, c: string) =>
  `range ${money(b.lo, c)} to ${money(b.hi, c)}`;

export function summarise(r: ClvOutput): string[] {
  const c = r.currency;
  const out: string[] = [];
  if (r.trust.level === "do_not_trust") {
    out.push("Do not act on this yet: " + r.trust.reasons.join(" "));
  }
  const t = r.totals;
  out.push(`Over the next ${r.horizonDays} days the ${r.history.customers}`
    + ` customers already known are expected to bring about `
    + `${money(t.clv.mean, c)} (${range(t.clv, c)}), about `
    + `${money(t.clvPerCustomer.mean, c)} each. New customers are not `
    + "counted.");
  out.push(`That is about ${Math.round(t.expectedPurchases.mean)} orders `
    + `(${Math.round(t.expectedPurchases.lo)} to `
    + `${Math.round(t.expectedPurchases.hi)}).`);
  out.push(`${Math.round(t.meanProbabilityAlive.mean * 100)} per cent of `
    + "customers are still likely to be buying on average; the rest have "
    + "probably left.");
  for (const s of r.segments) {
    out.push(`${s.segment}: ${s.customers} customers, about `
      + `${money(s.meanClv, c)} each over the period.`);
  }
  out.push(r.method.join(" "));
  return out;
}

/** The customers worth a win-back message: valuable but likely gone. */
export function atRisk(r: ClvOutput, top = 20) {
  return r.customers
    .filter((x) => x.probabilityAlive < 0.5 && x.frequency >= 2)
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, top);
}
