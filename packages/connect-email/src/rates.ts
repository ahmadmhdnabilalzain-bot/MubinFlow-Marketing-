// Stop rules for a sending domain: our own rules, not a provider's
// or regulator's. Complaints: aim under 0.1 per cent, stop at 0.3.
// Bounces: stop at 2 per cent. Small samples do not trigger a stop.
export const RULES = { complaintAim: 0.001, complaintStop: 0.003,
  bounceStop: 0.02, minSample: 200 } as const;

export type Counts = { delivered: number; bounced: number;
  complaints: number };
export type Call = "go" | "watch" | "stop" | "too-few";
export type Reading = { call: Call; complaintRate: number;
  bounceRate: number; reasons: string[] };

/** Rates are over messages sent (delivered plus bounced). */
export function judgeRates(c: Counts): Reading {
  const sent = c.delivered + c.bounced;
  const complaintRate = sent ? c.complaints / sent : 0;
  const bounceRate = sent ? c.bounced / sent : 0;
  const reasons: string[] = [];
  const pc = (x: number) => `${(x * 100).toFixed(2)} per cent`;
  if (complaintRate >= RULES.complaintStop) reasons.push(
    `complaints at ${pc(complaintRate)}; our stop line is 0.30`);
  if (bounceRate >= RULES.bounceStop) reasons.push(
    `bounces at ${pc(bounceRate)}; our stop line is 2.00`);
  // A stop is not held back by a small sample if it is already bad.
  if (reasons.length) return { call: "stop", complaintRate, bounceRate,
    reasons };
  if (sent < RULES.minSample) return { call: "too-few", complaintRate,
    bounceRate, reasons: [`only ${sent} sent; too few to judge`] };
  if (complaintRate >= RULES.complaintAim) reasons.push(
    `complaints at ${pc(complaintRate)}; aim under 0.10`);
  if (bounceRate >= RULES.bounceStop / 2) reasons.push(
    `bounces at ${pc(bounceRate)}; half way to the stop line`);
  return { call: reasons.length ? "watch" : "go", complaintRate,
    bounceRate, reasons };
}
