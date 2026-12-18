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
    at: o.at ?? FRESH };
}

/** Files a passing floor verdict of a page version on a job: the
 * sector's three sites (4mg) and beside the whole list (4nt). */
export async function passFloor(env: MarketingJobEnv, client: string,
  job: string, version: number) {
  const v: MarketingFloorFiled = { client, ...verdictOf({ job,
    subject: `v${version}`, ours: 8 }) };
  const old = await marketingFileFloorVerdict(env, { kind: "agent",
    id: "creative-director" }, v);
  const all = await passVisual(env, client, "page", job, `v${version}`);
  return old.ok ? all : old;
}

// The floor beside the whole reference list (LEDGER 4nt).
import {
  MARKETING_EXTRA_ASPECTS, marketingAspectsOf, marketingPicturesOf,
  marketingReferencesOf, type MarketingFloorPieceKind,
  type MarketingVisualEvidence, type MarketingVisualFiled,
} from "@payroll/contract";
import { marketingFileVisualVerdict } from "../../src/marketing";
import { MarketingCdVerdict, marketingCdRequired } from "@payroll/contract";
import { verdict as cdVerdict } from "../../../contract/tests/cd-kit";

/** A picture for every reference of the kind, each aspect of the kind
 * shown: all are "seen" and the category is closed (LEDGER 4nu). */
export const evidenceOf = (kind: MarketingFloorPieceKind):
  MarketingVisualEvidence => Object.fromEntries(marketingReferencesOf(
  kind).map((r) => [r.id, marketingPicturesOf({ pictures: ["capture.png"],
    aspects: Object.fromEntries(marketingAspectsOf(kind).map(
      (a) => [a, { pictures: ["x.png"] }])) })]));

/** A date after the cut of old verdicts (LEDGER 4op): a verdict made
 * before it, or undated, does not count. */
export const FRESH = "2026-12-18T09:00:00.000Z";

/** A verdict beside every reference of the kind in `evidence` (the
 * rest named not seen); each reference scores `floor`, ours `ours`. */
export function visualVerdictOf(o: { client: string;
  kind: MarketingFloorPieceKind; subject: string; version: string;
  ours: number; floor?: number; evidence: MarketingVisualEvidence;
  only?: string[]; at?: string }): MarketingVisualFiled {
  const at = o.at ?? FRESH;
  const ids = marketingReferencesOf(o.kind).map((r) => r.id);
  const seen = ids.filter((id) => (o.evidence[id] ?? []).length > 0
    && (o.only === undefined || o.only.includes(id)));
  const references = seen.map((id) => ({ id,
    scores: row(o.floor ?? 6), originality: o.floor ?? 6 }));
  const c = marketingFloorCompare(row(o.ours), references.map(
    (r) => r.scores), { ours: o.ours, floor: references.map(
      (r) => r.originality) });
  const notSeen = ids.filter((id) => !seen.includes(id));
  const extra = marketingAspectsOf(o.kind).filter((a) =>
    (MARKETING_EXTRA_ASPECTS as readonly string[]).includes(a));
  const aspects = Object.fromEntries(extra.map((a) => [a, { ours: o.ours,
    refs: Object.fromEntries(references.map((r) => [r.id,
      o.floor ?? 6])) }]));
  const aspectFalls = Object.keys(aspects).flatMap((aspect) =>
    o.ours < (o.floor ?? 6) ? [{ aspect, ours: o.ours,
      floor: o.floor ?? 6 }] : []);
  const pass = c.falls.length === 0 && aspectFalls.length === 0
    && notSeen.length === 0 && references.length > 0;
  return { aspects, aspectFalls, client: o.client, kind: o.kind,
    subject: o.subject,
    version: o.version, judge: "claude-test", costUsd: 0.1, references,
    notSeen, ours: row(o.ours), oursOriginality: o.ours, ...c, notes: [],
    liveAbsent: {}, liveGaps: [], liveExcused: [],
    outcome: pass ? "pass" : "fail", at,
    ...(marketingCdRequired(o.kind, at) ? { cd: MarketingCdVerdict.parse(
      cdVerdict({ kind: o.kind })) } : {}) };
}

/** Files a passing verdict of a piece, and gives the env its pictures. */
export async function passVisual(env: MarketingJobEnv, client: string,
  kind: MarketingFloorPieceKind, subject: string, version: string) {
  env.evidence = evidenceOf(kind);
  return marketingFileVisualVerdict(env, visualVerdictOf({ client, kind,
    subject, version, ours: 9, evidence: env.evidence }));
}
