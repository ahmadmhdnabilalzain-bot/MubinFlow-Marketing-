// The walk of one released calendar: the engine's own list of next
// steps is followed, document by document, for a video slot and a
// picture slot, until every step left waits for a person.
import { MARKETING_ARABIC_REVIEWER as ED } from "@payroll/contract";
import { marketingCarriesArabic } from "../../src/marketing/arabic";
import { marketingCatalogueEntry as catalogue,
  marketingLifecycleRow as lifecycle } from "../../src/marketing/common";
import { marketingConditions } from "../../src/marketing/conditions";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingStep } from "../../src/marketing/lifecycle";
import { marketingPlanTriggers } from "../../src/marketing/plan-triggers";
import { FULL_SCOPE, PERIOD, WalkRefusal, assertParses, dayOf, freshDoc }
  from "./walkthrough-kit";
import type { Doc, Id } from "./walkthrough-kit";
import { applyOrStop, moveOfStep } from "./walkthrough-steps";
import { loadFixture } from "../../../contract/tests/marketing-fixture";

export const VIDEO = "rim-202612-001";
export const PICTURE = "rim-202612-002";
const PIECE: readonly string[] = ["creative-brief", "copy-deliverable",
  "design-deliverable", "video-brief", "production-plan",
  "generation-plan", "rough-cut", "grade-pass", "sound-pass",
  "composite-pass", "video-deliverable"];

/** What a step of the walk is changed by, to prove it is needed. */
export type PieceAlter = {
  skipSignOff?: Id; skipReview?: { artifact: Id; by: string };
  without?: Id[]; };
export type PieceSettings = { language: "both" | "en";
  alter?: PieceAlter | undefined;
  /** The conditions the producing agents declare of every piece. */
  declared?: readonly string[] };
export type PieceWalk = { docs: Doc[]; keys: string[]; waiting: MarketingStep[];
  blocked: { artifact?: string; key?: string; why: string }[];
  starts: string[] };
type Row = Record<string, any>;

function calendar(language: string): Row {
  const b = (loadFixture("content-calendar") as { body: Row }).body;
  const two = (k: string, f: (r: Row, i: number) => Row) => [0, 1].map(
    (i) => f({ ...(b[k][i] as Row), id: `rim_202612_00${i + 1}` }, i));
  return { ...b, postSlots: two("postSlots", (r) => r),
    postContent: two("postContent", (r, i) => ({ ...r,
      contentType: i === 0 ? "reel" : "static" })),
    postMessage: two("postMessage", (r, i) => ({ ...r,
      language: i === 0 ? language : "en" })),
    postAssetsAndApprovals: two("postAssetsAndApprovals", (r) => r) };
}

const THERE: Id[] = ["marketing-strategy", "content-pillars",
  "research-dossier", "agency-recommendation", "brand-guidelines",
    "usage-report",
  "arabic-brand-sheet", "creative-direction"];
const done = (artifact: string, status: string, key?: string) => ({
  artifact: artifact as Id, version: 1, status: status as "draft",
  clientApproved: true, period: PERIOD, ...(key ? { key } : {}) });

function haveOf(docs: readonly Doc[], keys: readonly string[],
  s: PieceSettings) {
  const base = THERE.filter((a) => !s.alter?.without?.includes(a))
    .map((a) => done(a, "signed-off",
      a === "creative-direction" ? "c1" : undefined));
  return [...base, done("content-calendar", "released"),
    ...docs.map((d, i) => ({ ...done(d.envelope.artifact, d.envelope.status,
      keys[i]), version: d.envelope.version,
    clientApproved: d.envelope.clientApproval !== undefined,
    reviewedBy: d.envelope.reviews.map((r) => r.by),
    approved: d.envelope.approval !== undefined,
    carriesArabic: marketingCarriesArabic(JSON.stringify(d.body)) }))];
}

function stepsOf(docs: readonly Doc[], keys: readonly string[],
  s: PieceSettings, day: number) {
  const held = marketingConditions({ inScope: [...FULL_SCOPE], planIds: [],
    declared: [...(s.declared ?? [])] });
  const triggers = marketingPlanTriggers([{ artifact: "content-calendar",
    version: 1, status: "released", period: PERIOD,
    body: calendar(s.language) }]);
  const r = marketingNextSteps(haveOf(docs, keys, s), { client: "walk-client",
    period: PERIOD, today: dayOf(day), level: 1, scope: [...FULL_SCOPE],
    major: false, conditions: held.ok ? held.held : [], triggers,
    requiredReviewers: [...new Set(PIECE.flatMap((a) =>
      catalogue(a as Id)?.reviewers ?? []))] });
  if (!r.ok) throw new WalkRefusal("piece", "next-steps", r.code);
  return r;
}

function take(docs: Doc[], keys: string[], st: MarketingStep, day: number) {
  const e = catalogue(st.artifact);
  const r = lifecycle(st.artifact);
  const date = dayOf(day);
  if (!e || !r) throw new WalkRefusal(st.artifact, st.kind, "unknown");
  if (st.kind === "start") {
    const d = freshDoc(st.artifact, 1, date, "walk-client", docs);
    assertParses(d, "draft");
    docs.push(d);
    keys.push(st.key as string);
    return;
  }
  const i = docs.findIndex((x, n) => x.envelope.artifact === st.artifact
    && keys[n] === st.key);
  const doc = docs[i] as Doc;
  const move = moveOfStep(st, e, r, date, 1);
  if (!move) throw new WalkRefusal(st.artifact, st.kind, "no-move");
  const arabic = marketingCarriesArabic(JSON.stringify(doc.body));
  docs[i] = applyOrStop(doc, move, { today: date, major: false,
    requiredReviewers: [...e.reviewers, ...(arabic ? [ED] : [])],
    newerSignedOff: true });
}

const agent = (x: MarketingStep) => x.by !== "person" && x.by !== "client";
const skipped = (x: MarketingStep, a: PieceAlter = {}) =>
  (x.kind === "sign-off" && x.artifact === a.skipSignOff)
  || (x.kind === "review" && x.artifact === a.skipReview?.artifact
    && x.by === a.skipReview.by);

/** Walks the pieces of a released calendar to where a person is next. */
export function walkPieces(s: PieceSettings): PieceWalk {
  const docs: Doc[] = [];
  const keys: string[] = [];
  const starts: string[] = [];
  let day = 1;
  for (let guard = 0; guard < 200; guard += 1) {
    const mine = stepsOf(docs, keys, s, day).steps.filter((x) =>
      PIECE.includes(x.artifact));
    const next = mine.find((x) => agent(x) && !skipped(x, s.alter));
    if (!next) break;
    if (next.kind === "start") starts.push(`${next.artifact}/${next.key}`);
    take(docs, keys, next, day += 1);
  }
  const last = stepsOf(docs, keys, s, day);
  return { docs, keys, starts, waiting: last.steps.filter((x) =>
    PIECE.includes(x.artifact) && !agent(x)),
  blocked: last.blocked.map((b) => ({ ...(b.artifact ? { artifact:
    b.artifact } : {}), ...(b.key ? { key: b.key } : {}), why: b.why })) };
}
