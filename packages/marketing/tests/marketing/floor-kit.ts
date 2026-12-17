// A floor verdict made by the contract's own comparison, for tests of
// the gates that need one (LEDGER 4mg).
import {
  MARKETING_FLOOR_JUDGE_MODEL, marketingFloorCompare,
  marketingFloorOutcome, type MarketingFloorFiled,
  type MarketingFloorScores, type MarketingFloorVerdict,
} from "@payroll/contract";
import type { MarketingJobEnv } from "../../src/marketing";
import { marketingFileFloorVerdict } from "../../src/marketing";

const row = (n: number | null): MarketingFloorScores => ({ type: n,
  layout: n, imagery: n, motion: n, clarity: n, speed: n });
export const SITES = ["https://linear.app", "https://raycast.com",
  "https://cal.com"];

/** A verdict of three floor sites at 6, and ours at `ours` on every
 * criterion (a page; a picture has no motion or speed). */
export function verdictOf(o: { job: string; kind?: "pictures" | "page";
  subject: string; round?: number; ours: number; at?: string }):
  MarketingFloorVerdict {
  const kind = o.kind ?? "page", round = o.round ?? 1;
  const still = kind === "pictures";
  const ours = { ...row(o.ours), ...(still ? { motion: null, speed: null }
    : {}) };
  const floor = SITES.map((url) => ({ url, scores: row(6) }));
  const c = marketingFloorCompare(ours, floor.map((f) => f.scores));
  return { jobNumber: o.job, kind, subject: o.subject, round,
    sector: "software", judge: MARKETING_FLOOR_JUDGE_MODEL, costUsd: 0.1,
    shown: ["ours", ...SITES], ours, floor, ...c, notes: [],
    outcome: marketingFloorOutcome(c.falls, round),
    at: o.at ?? "2026-12-17T09:00:00.000Z" };
}

/** Files a passing floor verdict of a page version on a job. */
export function passFloor(env: MarketingJobEnv, client: string,
  job: string, version: number) {
  const v: MarketingFloorFiled = { client, ...verdictOf({ job,
    subject: `v${version}`, ours: 8 }) };
  return marketingFileFloorVerdict(env, { kind: "agent",
    id: "creative-director" }, v);
}
