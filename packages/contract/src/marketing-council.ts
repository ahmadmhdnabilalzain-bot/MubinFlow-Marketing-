// The concept council (LEDGER 4lm steps 3 and 4, 4lj): members on
// different Claude models brainstorm, draft whole-page concepts and
// cross-review, and the council returns five. The record is the proof:
// who sat, who drafted and who backed each of the five, how long it
// took and what it cost. A record that took more than five minutes is
// a refusal, whatever else it holds (the rule is in the schema, so no
// code path can accept one). The words are the members'; code holds
// only order, limits and gates (LEDGER 4le, 4lc).
import { z } from "zod";
import { marketingData } from "./marketing-product-ids";
import {
  MarketingBrandSource,
} from "./marketing-brand-source";
import { MarketingFloorSector } from "./marketing-floor";
import {
  MarketingCouncilFamily, MarketingCouncilRework, MarketingCouncilScope,
} from "./marketing-council-family";
import { MARKETING_PATH_CHARS } from "./marketing-bounds";
import { boundedData } from "./marketing-product-ids";

/** At least three members sit, on at least two different models (4nb:
 * every seat is Claude, so the second opinion is another model). */
export const MARKETING_COUNCIL_MEMBERS_MIN = 3;
export const MARKETING_COUNCIL_MODELS_MIN = 2;
/** The aim and the hard limit of the whole council, in milliseconds. */
export const MARKETING_COUNCIL_TARGET_MS = 120_000;
/** The council returns five whole-page concepts. */
export const MARKETING_COUNCIL_PICKS = 5;
/** Each reviewer backs this many drafts (fewer if there are fewer), so
 * that the five can be taken after a drafter's own back is set aside. */
export const MARKETING_COUNCIL_BACKS = 6;
/** Each member drafts two. */
export const MARKETING_COUNCIL_DRAFTS_MIN = 2;
export const MARKETING_COUNCIL_DRAFTS_MAX = 2;
/** Slips each seat may absorb: a 5xx retry, repair turn or failed ask
 * counts one; a seat's third holds the run (LEDGER 4mq, 4za). */
export const MARKETING_COUNCIL_FAILURES_MAX = 2;
/** Refill rounds a run may hold when the bans leave fewer than five. */
export const MARKETING_COUNCIL_REFILLS_MAX = 2;

const Slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/);
const Line = marketingData(200);
const Para = marketingData(600);
const Long = marketingData(1500);
const Note400 = marketingData(400);

export const MARKETING_COUNCIL_PHASES =
  ["brainstorm", "draft", "review", "distinct", "bench"] as const;
export const MarketingCouncilPhase = z.enum(MARKETING_COUNCIL_PHASES);
export type MarketingCouncilPhase = z.infer<typeof MarketingCouncilPhase>;

/** The website knowledge every member is given (LEDGER 4lp): the never
 * list and the minimum bar whole, and the sections that match the job,
 * chosen by code. `hash` is the SHA-256 of `text`; a member must carry
 * it. `ruleIds` are the item ids a concept may cite. */
export const MarketingCouncilCore = z.strictObject({
  hash: z.string().regex(/^[a-f0-9]{64}$/),
  text: marketingData(120_000),
  files: z.array(boundedData(MARKETING_PATH_CHARS, "path")).min(1),
  sections: z.array(z.strictObject({ file: boundedData(MARKETING_PATH_CHARS,
    "path"),
    heading: marketingData(120) })),
  ruleIds: z.array(z.string().regex(/^[A-Z]\d{1,2}$/)).min(1),
});
export type MarketingCouncilCore = z.infer<typeof MarketingCouncilCore>;
/** The pack a Claude member must have read a file of. */
export const MARKETING_COUNCIL_PACK = "website-guide";

/** The floor of the client's sector (LEDGER 4mg): the reference sites
 * no concept may be judged below, and the study files that say what a
 * page of the sector must do to stand next to them. While a sector's
 * files are not written the status is "pending" and no file is named;
 * once any exist they are all named (a test holds this). */
export const MarketingCouncilFloor = z.strictObject({
  sector: z.union([MarketingFloorSector, z.literal("all")]),
  sites: z.array(z.strictObject({ name: marketingData(80),
    url: z.url() })).min(1),
  criteria: z.strictObject({ status: z.enum(["pending", "written"]),
    files: z.array(boundedData(MARKETING_PATH_CHARS, "path")) }),
  /** The guidelines the makers follow and the gate checks (LEDGER 4mj):
   * the general ones and the sector's own, one plain sentence each. */
  guidelines: z.strictObject({ status: z.enum(["pending", "written"]),
    items: z.array(z.strictObject({ id: boundedData(60, "id"),
      sentence: marketingData(260), check: marketingData(20) })),
  }).default({ status: "pending", items: [] }),
}).superRefine((f, ctx) => {
  if ((f.guidelines.status === "written") !== (f.guidelines.items.length
    > 0)) {
    ctx.addIssue({ code: "custom", path: ["guidelines"],
      message: "guidelines are written exactly when items are given" });
  }
  if ((f.criteria.status === "written") !== (f.criteria.files.length > 0)) {
    ctx.addIssue({ code: "custom", path: ["criteria"],
      message: "criteria are written exactly when files are named" });
  }
});
export type MarketingCouncilFloor = z.infer<typeof MarketingCouncilFloor>;

/** What the council is given (the signed intake, as data). */
export const MarketingCouncilInput = z.strictObject({
  /** A job number (C-0001-J001) or an internal job (INT-council). */
  job: z.string().regex(/^(C-\d{4}-J\d{3}|INT-[a-z0-9][a-z0-9-]*)$/),
  /** The signed client brief, as text. */
  brief: marketingData(60_000),
  /** The order's shared context (LEDGER 4px): the same block every
   * agent call on the order gets, transcript and change list in it. */
  orderContext: marketingData(120_000).optional(),
  /** What the study of the client's current website found, if any. */
  websiteStudy: marketingData(30_000).optional(),
  /** The strategy statements a concept may carry: each of the five
   * carries a different one, so there are at least five. */
  statements: z.array(z.strictObject({ id: z.string()
    .regex(/^S\d{1,2}$/), text: Para })).min(MARKETING_COUNCIL_PICKS),
  /** The ids of the real product screens or outputs that may be shown. */
  screens: z.array(marketingData(80)),
  core: MarketingCouncilCore,
  /** The floor sites and criteria of the client's sector (LEDGER 4mg). */
  floor: MarketingCouncilFloor,
  /** The brand source of the signed intake (LEDGER 4lu), and, when the
   * client had none, what the logo job delivered. */
  brandSource: MarketingBrandSource,
  logoJob: z.strictObject({ delivered: z.boolean(), approved: z.boolean(),
    file: boundedData(MARKETING_PATH_CHARS, "path").optional(),
    colours: z.array(z.string().regex(/^[0-9A-F]{6}$/)).optional(),
  }).optional(),
  /** What the signed brief records of the products (its stock record
   * and product lines): code sets the suite of every concept from it, so
   * a not-yet-live product is never shown as live. Names are given only
   * where the order has them; `comingCount` is a count, never names. */
  suiteRecord: z.strictObject({ live: z.array(marketingData(60)).min(1)
    , next: z.array(marketingData(60)),
  coming: z.array(marketingData(60)),
  comingCount: z.number().int().min(1).optional() }).optional(),
  /** The owner's five, as text: the blind bench's reference. */
  benchReference: marketingData(20_000),
  /** Set when the brief lists more than one product (LEDGER 4ih). */
  family: MarketingCouncilFamily.optional(),
  /** Set on a rework: the current site is read for facts only. */
  rework: MarketingCouncilRework.optional(),
});
export type MarketingCouncilInput = z.infer<typeof MarketingCouncilInput>;

/** Round 1: one member's brainstorm. */
export const MarketingCouncilNote = z.strictObject({
  member: Slug, sector: Note400, attractive: Note400,
  extraValue: Note400,
});
export type MarketingCouncilNote = z.infer<typeof MarketingCouncilNote>;

/** Round 2: one whole-page concept (LEDGER 4lj), as a member wrote it.
 * The fields are those of the concept contract (marketing-landing-
 * concepts.ts), so a pick becomes a written concept without a guess. */
export const MarketingCouncilConceptBody = z.strictObject({
  headline: Line, message: Line, leadBelief: Line,
  centralIdea: marketingData(300),
  layout: z.array(marketingData(80)).min(1),
  palette: z.array(z.string().regex(/^[0-9A-F]{6}$/)).min(2),
  lookAndFeel: marketingData(400),
  type: z.strictObject({ families: Line, scale: Line }),
  heroTreatment: marketingData(400),
  suite: z.strictObject({ live: z.array(marketingData(60)).min(1),
    /** Products the brief records as not live yet (a Start that opens
     * Contact): never shown as live. */
    next: z.array(marketingData(60)).default([]),
    coming: z.array(marketingData(60)),
    /** How many sectors are coming soon, when the order gives a count
     * and no names. */
    comingCount: z.number().int().min(1).optional(),
    how: marketingData(400) }).refine((s) => s.live.length + s.next.length
    >= 2, { path: ["live"],
      message: "the suite shows at least two products, live or next" }),
  productAndWork: marketingData(400), motion: marketingData(400),
  statement: z.string().regex(/^S\d{1,2}$/),
  shows: z.enum(["product", "output", "none"]),
  screenIds: z.array(boundedData(80, "id")),
  sampleLabelled: z.boolean(),
  pagePicturePrompt: marketingData(1500),
  /** The recorded logo file the concept carries (LEDGER 4lu). */
  logo: marketingData(200),
  /** The ids of the core's items this concept meets or avoids. */
  cites: z.array(marketingData(8)).min(1),
});
export type MarketingCouncilConceptBody =
  z.infer<typeof MarketingCouncilConceptBody>;

/** A draft: the concept, its id (made by code) and its drafter. */
export const MarketingCouncilDraft = MarketingCouncilConceptBody.extend({
  id: Slug, drafter: Slug,
});
export type MarketingCouncilDraft = z.infer<typeof MarketingCouncilDraft>;

/** Round 3: a member's cross-review: the drafts it backs, best first. */
export const MarketingCouncilReview = z.strictObject({
  // bound: rule: a member backs a set number on the ballot
  member: Slug, backs: z.array(Slug).max(MARKETING_COUNCIL_BACKS),
  comment: Long,
});
export type MarketingCouncilReview = z.infer<typeof MarketingCouncilReview>;

/** One of the five, with who drafted it and who backed it. */
export const MarketingCouncilPick = z.strictObject({
  draft: MarketingCouncilDraft, backers: z.array(Slug),
});
export type MarketingCouncilPick = z.infer<typeof MarketingCouncilPick>;

/** The blind bench: the five and the owner's five, judged unlabelled. */
export const MarketingCouncilBench = z.strictObject({
  judges: z.array(z.strictObject({ member: Slug,
    verdict: z.enum(["council", "reference", "tie"]), why: Para })),
  result: z.enum(["won", "tied", "lost"]),
});
export type MarketingCouncilBench = z.infer<typeof MarketingCouncilBench>;

/** The judge of distinctness (the owner's rule: the five are totally
 * different). After the text gate one judge reads the five and names
 * any pair that shares a central idea; a named pair drops the lower
 * ranked of the two and the five are taken again. Accepted only when
 * the last round named none. */
export const MarketingCouncilDistinct = z.strictObject({
  judge: Slug,
  rounds: z.array(z.strictObject({ picks: z.array(Slug),
    // bound: rule: a pair is two concepts
    pairs: z.array(z.array(Slug).length(2)), why: marketingData(600),
    /** On a family brief: the verdict per concept on the scope. */
    scope: z.array(MarketingCouncilScope).optional() })),
  /** The rounds used up, the managing director's five (never a failed
   * council for a count). */
  decided: z.strictObject({ by: z.literal("managing-director"),
    picks: z.array(Slug), why: Para }).optional(),
});
export type MarketingCouncilDistinct =
  z.infer<typeof MarketingCouncilDistinct>;

/** A refill round (the backed drafts left fewer than five): the seats
 * asked for replacements, the ids that held the fixed facts, and the
 * text of what they were told not to reuse. Refills had no review. */
export const MarketingCouncilRefill = z.strictObject({
  round: z.number().int().min(1).max(MARKETING_COUNCIL_REFILLS_MAX),
  asked: z.array(Slug).min(1), drafts: z.array(Slug), avoid: Long,
});
export type MarketingCouncilRefill = z.infer<typeof MarketingCouncilRefill>;

/** A repair turn: a seat's answer failed a shape or reading check and
 * the seat was asked once more with the exact problem. `fixed` says
 * whether the second answer held; if not, the seat was dropped. */
export const MarketingCouncilRepair = z.strictObject({
  seat: Slug, phase: MarketingCouncilPhase, problem: Para,
  fixed: z.boolean(),
});
export type MarketingCouncilRepair = z.infer<typeof MarketingCouncilRepair>;

/** A member as it sat: its vendor, its model, its time and cost. */
export const MarketingCouncilSeat = z.strictObject({
  id: Slug, vendor: boundedData(40, "id"), model: marketingData(80),
  ms: z.number().int().min(0), costUsd: z.number().min(0),
  /** The core hash the member carried (said back to the council) and,
   * for a member that reads packs, the pack files it read. */
  core: z.strictObject({ hash: z.string(), readsPacks: z.boolean(),
    filesRead: z.array(boundedData(MARKETING_PATH_CHARS, "path")) }).optional(),
  /** The item ids the member cited in the concepts it drafted. */
  cited: z.array(marketingData(8)),
  failures: z.array(z.strictObject({ phase: MarketingCouncilPhase,
    why: Para })),
});
export type MarketingCouncilSeat = z.infer<typeof MarketingCouncilSeat>;

const Ms = z.number().int().min(0);

/** A seat's talk with the chair about the ruling: the seat confirms it
 * or says what is wrong; after three such turns a ruling ends it. */
export const MarketingCouncilTalk = z.strictObject({
  seat: Slug,
  state: z.enum(["open", "answered", "confirmed"]),
  turns: z.array(z.strictObject({ by: Slug,
    kind: z.enum(["ask", "answer", "again", "confirm", "ruling", "cancel",
      "event"]),
    text: Para })),
});
export type MarketingCouncilTalk = z.infer<typeof MarketingCouncilTalk>;

/** The whole council, accepted or refused. */
export const MarketingCouncilRun = z.strictObject({
  job: boundedData(40, "id"),
  /** "held" is not a verdict: `heldFor` says what it waits for. */
  status: z.enum(["accepted", "refused", "held"]),
  heldFor: z.enum(["technical", "seat"]).optional(),
  /** What the managing director wrote and the gate refused: kept whole. */
  heldDrafts: z.array(z.string()).optional(),
  refusedWhy: Para.optional(),
  /** Too few drafts were backed: what the managing director kept and
   * ordered from their makers. */
  ordered: z.strictObject({ keep: z.array(Slug), orders: z.array(
    z.strictObject({ maker: Slug, change: Para })) }).optional(),
  coreHash: z.string().regex(/^[a-f0-9]{64}$/),
  seats: z.array(MarketingCouncilSeat),
  notes: z.array(MarketingCouncilNote),
  drafts: z.array(MarketingCouncilDraft),
  dropped: z.array(z.strictObject({ id: boundedData(60, "id"),
    drafter: Slug, why: Para })),
  reviews: z.array(MarketingCouncilReview),
  picks: z.array(MarketingCouncilPick),
  bench: MarketingCouncilBench.optional(),
  /** Each seat's talk on the ruling; an accepted run has all ended. */
  talks: z.array(MarketingCouncilTalk),
  /** The owner judged the order (4xe): no judge of distinctness, no
   * bench; the record says so. */
  ownerJudged: z.boolean().optional(),
  distinct: MarketingCouncilDistinct.optional(),
  // bound: guard: refill rounds, so a council always ends
  refills: z.array(MarketingCouncilRefill).max(
    MARKETING_COUNCIL_REFILLS_MAX).optional(),
  repairs: z.array(MarketingCouncilRepair).optional(),
  /** Each seat's limit, the run's total used, and whether a seat went
   * past its limit; written when any slip was used. */
  failureBudget: z.strictObject({ limit: z.number().int().min(0),
    used: z.number().int().min(0), held: z.boolean() }).optional(),
  elapsedMs: Ms, targetMs: z.literal(MARKETING_COUNCIL_TARGET_MS),
  withinTarget: z.boolean(),
  phaseMs: z.strictObject({ brainstorm: Ms, draft: Ms, review: Ms,
    distinct: Ms, bench: Ms }),
  costUsd: z.number().min(0),
}).superRefine((r, ctx) => {
  const bad = (message: string) => ctx.addIssue({ code: "custom", message });
  if (r.status !== "accepted" && r.refusedWhy === undefined) {
    bad("a council that did not finish says why");
  }
  if (r.withinTarget !== (r.elapsedMs <= r.targetMs)) {
    bad("withinTarget does not match the time taken");
  }
  if (r.status === "accepted") acceptedProblems(r).forEach(bad);
});
export type MarketingCouncilRun = z.infer<typeof MarketingCouncilRun>;

/** Why a record may not be accepted; [] when it may. */
function acceptedProblems(r: MarketingCouncilRun): string[] {
  const out: string[] = [];
  if (r.talks.length === 0) {
    out.push("an agreed council carries each seat's talk");
  }
  for (const t of r.talks) {
    if (t.state !== "confirmed") {
      out.push(`${t.seat} has not confirmed the ruling`);
    }
  }
  if (r.picks.length !== MARKETING_COUNCIL_PICKS) {
    out.push(`the council returns ${MARKETING_COUNCIL_PICKS}, not `
      + `${r.picks.length}`);
  }
  const sat = r.seats.filter((s) => s.failures.length === 0);
  if (sat.length < MARKETING_COUNCIL_MEMBERS_MIN
    || new Set(sat.map((s) => s.model)).size
      < MARKETING_COUNCIL_MODELS_MIN) {
    out.push("at least three members on two models sat every round");
  }
  const decided = r.distinct?.decided !== undefined;
  if (r.ownerJudged !== true && !decided
    && r.distinct?.rounds.at(-1)?.pairs.length !== 0) {
    out.push("the judge of distinctness has not cleared the five");
  }
  if (!decided
    && r.distinct?.rounds.at(-1)?.scope?.some((s) => !s.holds)) {
    out.push("a concept of the five does not hold for the whole family");
  }
  if (r.ownerJudged !== true
    && (r.bench === undefined || r.bench.result === "lost")) {
    out.push("the set has not beaten or matched the owner's five");
  }
  for (const s of sat) {
    if (s.core?.hash !== r.coreHash) {
      out.push(`${s.id} does not carry the website knowledge core`);
    } else if (s.core.readsPacks && !s.core.filesRead.some((f) =>
      f.startsWith(`${MARKETING_COUNCIL_PACK}/`))) {
      out.push(`${s.id} read no file of the ${MARKETING_COUNCIL_PACK} pack`);
    }
  }
  for (const p of r.picks) {
    if (p.backers.length === 0) {
      out.push(`${p.draft.id} has no backer besides its drafter`);
    }
  }
  return out;
}
