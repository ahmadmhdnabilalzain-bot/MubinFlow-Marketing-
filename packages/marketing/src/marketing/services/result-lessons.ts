// Results teach the agents (LEDGER 4wl): the traits that win or lose for
// a client, read from the client's results after each reporting period,
// become client-scope lessons in the lessons loop that already exists
// (4dt, 4lb); there is no second loop. A trait with enough posts and
// impressions behind it and a clear lift against the client's own median
// is proposed with its figures as quoted evidence, decided by the named
// role through `lesson_decide`. Maker and reviewer carry the same lesson
// (4vc), and the store keeps it to this client's tasks. A trait that stops
// holding is put forward for retirement. Nothing here writes a pack.
import type { MarketingLesson } from "@payroll/contract";
import { marketingKeyedId } from "./common";
import { marketingMayDecide, marketingMayPropose } from "./lesson-match";
import type { MarketingLessonStore } from "./lesson-store";
import {
  marketingResultRuleRefusal, marketingResultTraitRefusal, type ResultForbidden,
} from "./result-lessons-guards";
import {
  marketingResultTraitKey, marketingResultTraitReadings, type ResultPost,
  type TraitReading,
} from "./result-lessons-trait";
import { marketingToldCut } from "./told-cut";

/** Where a service's lessons apply: its artifact, and its maker and
 * reviewer, who read the same lesson. */
export type ResultScope = { artifact: MarketingLesson["artifacts"][number];
  roles: MarketingLesson["roles"] };
/** The scope of each service whose month report teaches (4wl). */
export const MARKETING_RESULT_SCOPES = {
  social: { artifact: "content-calendar", roles: ["social-media-manager",
    "creative-director"] },
  ads: { artifact: "campaign-build", roles: ["ppc-specialist",
    "marketing-analyst"] },
  search: { artifact: "seo-change-set", roles: ["seo-specialist",
    "performance-lead"] },
} as const satisfies Record<string, ResultScope>;
const PROPOSER = "operations-manager" as const;
const TAG = "result:v1";

const PHRASE: Record<string, (v: string) => string> = {
  format: (v) => `the ${v} format`, hookStyle: (v) => `a ${v} hook`,
  length: (v) => `the ${v} length`, postTime: (v) => `the ${v} posting time`,
  topic: (v) => `the ${v} topic`,
};

const seasonWords = (s: string) => s.replace(/-/g, " ");

/** The fixed rule of a trait: the kind of trait and the channel, never
 * the client's words or figures. */
export function marketingResultRule(r: TraitReading): string {
  const what = (PHRASE[r.dimension] ?? ((v) => v))(r.value);
  const when = r.season ? ` in the ${seasonWords(r.season)} period only`
    : "";
  return `Do${r.direction === "win" ? "" : " not"} use ${what} on ${
    r.channel}${when}.`;
}

/** The evidence line: the trait's identity and the figures, parseable. */
export function marketingResultEvidence(r: TraitReading, sector: string) {
  const head = `${TAG} ch=${r.channel} trait=${r.dimension}:${r.value} dir=${
    r.direction} n=${r.posts} imp=${r.impressions} lift=${r.lift} sector=`;
  const tail = ` season=${r.season ?? "none"}`;
  // the sector gives way, so the parts the lesson is matched by stay whole
  const room = Math.max(0, 160 - head.length - tail.length);
  return `${head}${sector.replace(/\s+/g, "-").toLowerCase()
    .slice(0, room)}${tail}`.slice(0, 160);
}

/** What a lesson's evidence line says; null when it is not a result's. */
export function marketingParseResultEvidence(e: string): { channel: string;
  trait: string; direction: string; posts: number; impressions: number;
  lift: number; sector: string; season: string | null } | null {
  if (!e.startsWith(`${TAG} `)) return null;
  const f = Object.fromEntries(e.slice(TAG.length + 1).split(" ")
    .map((x) => x.split("=") as [string, string]));
  return { channel: f["ch"] ?? "", trait: f["trait"] ?? "",
    direction: f["dir"] ?? "", posts: Number(f["n"]),
    impressions: Number(f["imp"]), lift: Number(f["lift"]),
    sector: f["sector"] ?? "", season: f["season"] === "none"
      ? null : (f["season"] ?? null) };
}

const keyOfLesson = (l: MarketingLesson) => {
  const e = marketingParseResultEvidence(l.evidence);
  return e ? `${e.channel}|${e.trait}|${e.direction}|${e.season ?? "none"}`
    : null;
};

// a rate with four places, written out (no money here)
const fixed4 = (x: number) => x.toLocaleString("en", {
  minimumFractionDigits: 4, maximumFractionDigits: 4, useGrouping: false });

const quote = (r: TraitReading, metric: string) => `${r.dimension}:${
  r.value} on ${r.channel}: ${r.posts} posts, ${r.impressions} impressions, `
  + `median ${metric} ${fixed4(r.median)} against the client's own `
  + `${fixed4(r.own)} (lift ${r.lift})${r.season ? `; ${r.season} `
    + "period" : ""}`;

export type ResultLessonInput = { client: string; sector: string;
  period: string; at: string; posts: readonly ResultPost[];
  metric?: string; lowerBetter?: boolean; scope?: ResultScope;
  /** Pack rules for the maker's role that a trait may not break. */
  rules?: readonly ResultForbidden[] };

export type ResultLessonRun = { proposed: MarketingLesson[];
  refreshed: MarketingLesson[]; refused: { trait: string; why: string }[];
  thin: { trait: string; why: string }[];
  /** Open or approved result lessons whose trait no longer holds. */
  retire: { id: string; why: string }[] };

const name = (r: TraitReading) => `${r.channel} ${r.dimension}:${r.value}`;

function holds(l: MarketingLesson, now: Map<string, TraitReading>) {
  const e = marketingParseResultEvidence(l.evidence);
  const k = keyOfLesson(l);
  if (!e || !k) return true;
  const r = now.get(k);
  if (r && !r.thin) return true;
  return false;
}

function why(l: MarketingLesson, all: readonly TraitReading[]): string {
  const e = marketingParseResultEvidence(l.evidence)!;
  const [dim, val] = e.trait.split(":");
  const r = all.find((x) => x.channel === e.channel && x.dimension === dim
    && x.value === val);
  if (!r) return "the trait is not in the latest results";
  return r.thin ? `thin now: ${r.thin}` : `no longer a ${e.direction}: `
    + `lift ${r.lift}`;
}

/** After a reporting period: proposes the traits that hold, refreshes an
 * open proposal, and names the result lessons that stopped holding. */
export function marketingResultLessons(store: MarketingLessonStore,
  i: ResultLessonInput): ResultLessonRun {
  const metric = i.metric ?? "ctr";
  const all = marketingResultTraitReadings(i.posts, i.lowerBetter ?? false);
  const now = new Map(all.filter((r) => r.direction !== "neutral")
    .map((r) => [marketingResultTraitKey(r), r]));
  const own = store.list(i.client);
  const sc = i.scope ?? MARKETING_RESULT_SCOPES.social;
  // only this service's lessons, on channels read this period: a month
  // with no results, or another service's step, judges nothing
  const read = new Set(i.posts.map((p) => p.channel));
  const mine = own.filter((l) => l.status !== "retired"
    && keyOfLesson(l) !== null && l.artifacts.includes(sc.artifact)
    && read.has(marketingParseResultEvidence(l.evidence)!.channel));
  const out: ResultLessonRun = { proposed: [], refreshed: [], refused: [],
    thin: [], retire: [] };
  for (const r of all.filter((x) => x.direction !== "neutral")) {
    if (r.thin) { out.thin.push({ trait: name(r), why: r.thin }); continue; }
    const k = marketingResultTraitKey(r);
    const have = mine.find((l) => keyOfLesson(l) === k);
    const bad = marketingResultTraitRefusal(r, i.rules);
    if (bad) { out.refused.push({ trait: name(r), why: bad }); continue; }
    if (have) { refresh(store, have, r, i, metric, out); continue; }
    file(store, r, i, metric, own, out);
  }
  for (const l of mine) {
    if (!holds(l, now)) out.retire.push({ id: l.id, why: why(l, all) });
  }
  return out;
}

function file(store: MarketingLessonStore, r: TraitReading,
  i: ResultLessonInput, metric: string, own: readonly MarketingLesson[],
  out: ResultLessonRun): void {
  const sc = i.scope ?? MARKETING_RESULT_SCOPES.social;
  const rule = marketingResultRule(r);
  const evidence = marketingResultEvidence(r, i.sector);
  const lesson: MarketingLesson = { id: marketingKeyedId("lesson",
    i.client, "retro", `${marketingResultTraitKey(r)}@${i.period}`, rule),
  client: i.client, scope: "client", roles: [...sc.roles],
  artifacts: [sc.artifact],
  trigger: "retro", ground: "brief", rule, evidence, quotes: [quote(r,
    metric)], status: "proposed", proposedBy: PROPOSER, createdAt: i.at,
  hits: 0, repeats: 0, held: 0 };
  const bad = marketingMayPropose(PROPOSER, lesson)
    ?? marketingResultRuleRefusal(rule, i.client, own, lesson);
  if (bad) { out.refused.push({ trait: name(r), why: bad }); return; }
  const w = store.put(lesson);
  if (w.ok) out.proposed.push(w.lesson);
}

function refresh(store: MarketingLessonStore, have: MarketingLesson,
  r: TraitReading, i: ResultLessonInput, metric: string,
  out: ResultLessonRun): void {
  if (have.status !== "proposed") return;
  const w = store.replace({ ...have,
    evidence: marketingResultEvidence(r, i.sector),
    quotes: [...(have.quotes ?? []), quote(r, metric)].slice(-10) });
  if (w.ok) out.refreshed.push(w.lesson);
}

/** Retires result lessons, through the roles that may decide them: the
 * signer of the artifact or the account manager. A refusal is in words;
 * nothing is deleted. */
export function marketingRetireResultLessons(store: MarketingLessonStore,
  client: string, items: readonly { id: string; why: string }[],
  by: string, at: string): { retired: string[];
    refused: { id: string; why: string }[] } {
  const retired: string[] = [];
  const refused: { id: string; why: string }[] = [];
  for (const it of items) {
    const l = store.get(client, it.id);
    const bad = !l ? "no such lesson" : marketingMayDecide(by, l, "retire");
    if (bad || !l) { refused.push({ id: it.id, why: bad ?? "" }); continue; }
    const w = store.replace({ ...l, status: "retired", decidedBy: by as
      never, decidedAt: at, reason: marketingToldCut(it.why, 300) });
    if (w.ok) retired.push(it.id);
  }
  return { retired, refused };
}
