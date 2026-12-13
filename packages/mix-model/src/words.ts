// Plain words for a result, so a reader is told what it can and
// cannot support. Never says more than the model shows.
import type { MixOutput } from "./schema";

const money = (n: number, c: string) =>
  `${c} ${Math.round(n).toLocaleString("en-GB")}`;

export function summarise(r: MixOutput): string[] {
  const out: string[] = [];
  if (r.trust.level === "do_not_trust") {
    out.push("Do not act on this yet: " + r.trust.reasons.join(" "));
  }
  for (const c of r.channels) {
    out.push(`${c.channel}: each ${r.currency} 1 returned about `
      + `${c.roas.mean.toFixed(2)} (range ${c.roas.lo.toFixed(2)} to `
      + `${c.roas.hi.toFixed(2)}).`);
  }
  const p = r.reallocation;
  out.push(p.action === "shift"
    ? `Moving spend as suggested adds about ${money(p.expectedGain.mean,
      r.currency)} over ${p.days} days (range `
      + `${money(p.expectedGain.lo, r.currency)} to `
      + `${money(p.expectedGain.hi, r.currency)}).`
    : "The data does not show a move that clearly pays: hold the split.");
  out.push(p.boundsNote.join(" "), p.carryOverNote.join(" "));
  out.push(r.method.join(" "));
  return out;
}
