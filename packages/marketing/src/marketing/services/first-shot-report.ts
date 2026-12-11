// The read part for the operator: the first-shot rate and the waste,
// by agent, service and cause. An asset counts as first shot when its
// first paid attempt was used. Fewer than 20 assets conclude nothing.
import type { ShotRecord } from "./first-shot-types";

export const MARKETING_FIRST_SHOT_AIM = 0.9;
export const MARKETING_FIRST_SHOT_ALARM = 0.8;
export const MARKETING_FIRST_SHOT_MIN = 20;

export type ShotRate = { assets: number; firstShot: number;
  share: number; wasteMicros: number;
  status: "meets-aim" | "below-aim" | "alarm" | "too-few" };
export type ShotReport = ShotRate & {
  byAgent: Record<string, ShotRate>; byService: Record<string, ShotRate>;
  wasteByCause: Record<string, { count: number; micros: number }>;
  open: number };

function rate(rows: ShotRecord[]): ShotRate {
  const firsts = new Map<string, ShotRecord>();
  for (const r of rows) {
    const k = `${r.client}|${r.piece}|${r.asset}`;
    const was = firsts.get(k);
    if (!was || r.attempt < was.attempt) firsts.set(k, r);
  }
  const done = [...firsts.values()].filter((r) => r.outcome !== "pending");
  const hit = done.filter((r) => r.outcome === "used").length;
  const share = done.length ? hit / done.length : 0;
  const status = done.length < MARKETING_FIRST_SHOT_MIN ? "too-few"
    : share >= MARKETING_FIRST_SHOT_AIM ? "meets-aim"
      : share >= MARKETING_FIRST_SHOT_ALARM ? "below-aim" : "alarm";
  const wasteMicros = rows.filter((r) => r.outcome === "waste")
    .reduce((a, r) => a + r.cost, 0);
  return { assets: done.length, firstShot: hit, share, wasteMicros,
    status };
}

function by(rows: ShotRecord[], key: (r: ShotRecord) => string) {
  const out: Record<string, ShotRate> = {};
  for (const k of new Set(rows.map(key))) {
    out[k] = rate(rows.filter((r) => key(r) === k));
  }
  return out;
}

/** The report over the records of one client or of all. */
export function marketingFirstShotReport(rows: ShotRecord[]): ShotReport {
  const cause: ShotReport["wasteByCause"] = {};
  for (const r of rows.filter((x) => x.outcome === "waste")) {
    const k = r.cause ?? "unnamed";
    const c = cause[k] ?? { count: 0, micros: 0 };
    cause[k] = { count: c.count + 1, micros: c.micros + r.cost };
  }
  return { ...rate(rows), byAgent: by(rows, (r) => r.agent),
    byService: by(rows, (r) => r.service), wasteByCause: cause,
    open: rows.filter((r) => r.outcome === "pending").length };
}
