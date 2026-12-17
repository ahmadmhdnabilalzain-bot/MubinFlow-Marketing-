// A floor verdict made by the contract's own comparison, for tests of
// the gates that need one (LEDGER 4mg).
import {
  MARKETING_FLOOR_CRITERIA, marketingFloorCompare,
  marketingFloorOutcome, type MarketingFloorFiled,
  type MarketingFloorScores, type MarketingFloorVerdict,
} from "@payroll/contract";
import type { MarketingJobEnv } from "../../src/marketing";
import { marketingFileFloorVerdict } from "../../src/marketing";

export const row = (n: number | null): MarketingFloorScores =>
  Object.fromEntries(MARKETING_FLOOR_CRITERIA.map((c) => [c, n])) as
  MarketingFloorScores;
export const SITES = ["https://linear.app", "https://raycast.com",
  "https://cal.com"];

/** A verdict of three floor sites at 6 (originality too), and ours at
 * `ours` on every criterion and in originality (a page; a picture has
 * no motion or speed). */
export function verdictOf(o: { job: string; kind?: "pictures" | "page";
  subject: string; round?: number; ours: number; at?: string }):
  MarketingFloorVerdict {
  const kind = o.kind ?? "page", round = o.round ?? 1;
  const still = kind === "pictures";
  const ours = { ...row(o.ours), ...(still ? { navigation: null,
    motion: null, interaction: null, speed: null, phone: null } : {}) };
  const floor = SITES.map((url) => ({ url, scores: row(6),
    originality: 6 }));
  const c = marketingFloorCompare(ours, floor.map((f) => f.scores),
    { ours: o.ours, floor: floor.map((f) => f.originality) });
  return { jobNumber: o.job, kind, subject: o.subject, round,
    sector: "software", judge: "gemini-test", costUsd: 0.1,
    guidelines: [], reskin: [], shown: ["ours", ...SITES], ours,
    oursOriginality: o.ours, floor, ...c, notes: [],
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
