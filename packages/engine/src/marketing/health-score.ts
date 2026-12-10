// Account health. A score from 0 to 100 computed from four records:
// delivery (pieces on time), response (answers inside the window),
// results (targets met) and payment (days overdue). The weights and
// thresholds are named constants. Thresholds open an escalation for the
// account manager; a score never claims the client is happy.
export const MARKETING_HEALTH_WEIGHTS = {
  delivery: 30, response: 20, results: 30, payment: 20,
} as const;

/** Below this score an escalation opens. */
export const MARKETING_HEALTH_WATCH = 70;
/** Below this score it goes to the operations manager. */
export const MARKETING_HEALTH_CRITICAL = 50;
/** An invoice this many days overdue opens an escalation by itself
 * (the chase ladder ends at day 15). */
export const MARKETING_HEALTH_PAYMENT_DAYS = 15;

export type MarketingHealthRecords = {
  /** Pieces due in the period, and how many were delivered on time. */
  delivery: { due: number; onTime: number };
  /** Client messages, and how many were answered inside the window. */
  response: { received: number; inWindow: number };
  /** Targets set in the period, and how many were met. */
  results: { targets: number; met: number };
  /** Days the oldest unpaid invoice is overdue; 0 when none. */
  payment: { oldestOverdueDays: number };
};

export type MarketingHealthPart =
  "delivery" | "response" | "results" | "payment";
export type MarketingHealthLevel = "healthy" | "watch" | "critical";

export type MarketingHealth = {
  score: number;
  level: MarketingHealthLevel;
  /** Each part, 0 to 1, or null where there are no records. */
  parts: Record<MarketingHealthPart, number | null>;
  /** Why an escalation opens; empty when none does. */
  reasons: string[];
  escalate: boolean;
};

const ratio = (num: number, den: number): number | null =>
  den > 0 ? Math.min(1, Math.max(0, num / den)) : null;

/** Payment part: full at 0 days overdue, nil at the chase limit. */
const paymentPart = (days: number): number =>
  Math.max(0, 1 - Math.max(0, days) / MARKETING_HEALTH_PAYMENT_DAYS);

/** Score an account. A part with no records is left out and the other
 * weights are scaled up, so silence is not scored as good or bad. */
export function marketingHealth(r: MarketingHealthRecords):
  MarketingHealth {
  const parts = {
    delivery: ratio(r.delivery.onTime, r.delivery.due),
    response: ratio(r.response.inWindow, r.response.received),
    results: ratio(r.results.met, r.results.targets),
    payment: paymentPart(r.payment.oldestOverdueDays),
  };
  let got = 0; let weight = 0;
  for (const k of Object.keys(parts) as MarketingHealthPart[]) {
    const v = parts[k];
    if (v === null) continue;
    got += v * MARKETING_HEALTH_WEIGHTS[k];
    weight += MARKETING_HEALTH_WEIGHTS[k];
  }
  // Payment is always scored, so the weight is never zero.
  const score = Math.round((got / weight) * 100);
  const reasons: string[] = [];
  if (score < MARKETING_HEALTH_WATCH) reasons.push(
    `Score ${score} is under ${MARKETING_HEALTH_WATCH}.`);
  if (r.payment.oldestOverdueDays >= MARKETING_HEALTH_PAYMENT_DAYS) {
    reasons.push(`An invoice is ${r.payment.oldestOverdueDays} days `
      + "overdue.");
  }
  const level: MarketingHealthLevel = score < MARKETING_HEALTH_CRITICAL
    ? "critical" : score < MARKETING_HEALTH_WATCH ? "watch" : "healthy";
  return { score, level, parts, reasons, escalate: reasons.length > 0 };
}
