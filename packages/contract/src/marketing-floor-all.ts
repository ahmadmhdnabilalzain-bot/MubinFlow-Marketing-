// The floor is the whole reference list (LEDGER 4nt): every visual piece
// we make is judged beside every reference of its kind and must be at or
// above all of them (the 4mg rules, against the best of them). The list
// is org/reference-floor.json; the pictures of each reference are filed
// in org/visual-evidence.json. A reference with no pictures is "not
// seen": it blocks a pass until it is captured or the lead lists it as
// unreachable. Nothing is shown to the owner or a client, or delivered,
// without a passing verdict of that piece's own version. Figures are
// computed by code, never trusted (LEDGER 4lc).
import { marketingSameValues } from "./marketing-same";
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import {
  MARKETING_FLOOR_CRITERIA, MARKETING_FLOOR_SUMMARIES,
  MarketingFloorScores, marketingFloorCompare, MarketingFloorJob,
} from "./marketing-floor-verdict";
import {
  MARKETING_LIVE_ASPECTS, MarketingExtraAspect, marketingAspectCoverage,
  marketingAspectFalls, marketingAspectsOf, marketingCategoryProblems,
  marketingPicturesOf,
  type MarketingPictures,
} from "./marketing-floor-aspects";
import {
  MarketingCdVerdict, marketingCdGateProblems,
} from "./marketing-cd-verdict";
import { marketingIdsFor } from "./marketing-reference-index";
import { marketingVerdictCounts } from "./marketing-verdict-void";
import floor from "../../../org/reference-floor.json";
import { boundedText } from "./marketing-bounds";
import { MarketingConsult } from "./marketing-consult";

export const MARKETING_FLOOR_PIECE_KINDS = ["page", "concept", "logo", "kit",
  "post", "story", "ad", "report", "deck", "guide", "email",
  "ui-component"] as const;
export type MarketingFloorPieceKind =
  typeof MARKETING_FLOOR_PIECE_KINDS[number];
export const MarketingFloorPieceKind = z.enum(MARKETING_FLOOR_PIECE_KINDS);
/** Kinds no one makes or judges any more (4wy). A verdict filed for one
 * still reads, as it was filed; its figures are not worked out again. */
export const MARKETING_FLOOR_RETIRED_KINDS = ["card-page"] as const;
type RetiredKind = typeof MARKETING_FLOOR_RETIRED_KINDS[number];
const retired = (kind: string): kind is RetiredKind =>
  (MARKETING_FLOOR_RETIRED_KINDS as readonly string[]).includes(kind);

export type MarketingReference = { id: string; url: string; group: string;
  kinds: readonly MarketingFloorPieceKind[];
  /** A film reference: the hash of the film, its note is the evidence
   * (LEDGER 4ov). */
  note?: string };

type RefRow = { id: string; url: string; kinds?: string[];
  note?: string };
/** Every reference, with the kinds of work it judges. */
export const MARKETING_REFERENCES: readonly MarketingReference[] =
  floor.groups.flatMap((g) => (g.references as RefRow[]).map((r) => ({
    id: r.id, url: r.url, group: g.id,
    kinds: (r.kinds ?? g.kinds) as MarketingFloorPieceKind[],
    ...(r.note ? { note: r.note } : {}) })));

/** The references a kind of piece is judged beside. With a sector
 * (LEDGER 4oq): that sector's and the general ones, read from the
 * evidence file's entries (`raw`); an unknown sector throws. */
export const marketingReferencesOf = (kind: MarketingFloorPieceKind,
  sector?: string, raw?: unknown) => {
  // a retired reference is named to no one (LEDGER 4pg)
  const own = MARKETING_REFERENCES.filter((r) => r.kinds.includes(kind)
    && !(floor.retired as string[]).includes(r.id));
  if (sector === undefined && raw === undefined) return own;
  const ids = marketingIdsFor(kind, sector, raw as never);
  return own.filter((r) => ids.includes(r.id));
};

/** The visual kind of a document's artifact; null where it has none. */
export const marketingVisualKindOf = (artifact: string):
  MarketingFloorPieceKind | null => {
  const k = (floor.artifacts as Record<string, string>)[artifact];
  return MarketingFloorPieceKind.safeParse(k).data ?? null;
};

/** The pictures filed for each reference: id to picture paths, with
 * the aspects each was studied on (LEDGER 4nu). */
export type MarketingVisualEvidence = Readonly<Record<string,
  MarketingPictures>>;

/** Reads org/visual-evidence.json as it stands: `entries`, each with an
 * `id`, `pages` of `pictures` (all of them count) and, where it was not
 * seen, `notSeen`; an entry's `aspects` ride along when it has them.
 * An entry with no picture, or marked notSeen, is left out, so that
 * reference is "not seen". A plain `references` map is read too. */
export function marketingVisualEvidenceOf(raw: unknown):
  MarketingVisualEvidence {
  const o = raw as { entries?: unknown; references?: unknown } | null;
  const refs = o?.entries ?? o?.references;
  const rows: [string, unknown][] = Array.isArray(refs)
    ? refs.map((r) => [String((r as { id?: unknown }).id), r])
    : Object.entries(refs ?? {});
  const out: Record<string, MarketingPictures> = {};
  for (const [id, r] of rows) {
    const e = r as { pages?: { pictures?: unknown }[] } | null;
    const pages = Array.isArray(e?.pages) ? e.pages.flatMap((p) =>
      Array.isArray(p.pictures) ? p.pictures : []) : undefined;
    const pics = marketingPicturesOf({ ...(e as object),
      ...(pages ? { pictures: pages } : {}) });
    if (pics.length > 0) out[id] = pics;
  }
  return out;
}

/** The references the lead marked unreachable. */
export const MARKETING_UNREACHABLE: readonly string[] = floor.unreachable;

/** What a piece of this kind is judged beside now: `judge` has pictures,
 * `notSeen` has none and is not marked unreachable. */
export function marketingVisualState(kind: MarketingFloorPieceKind,
  evidence: MarketingVisualEvidence,
  unreachable: readonly string[] = MARKETING_UNREACHABLE,
  scope?: { sector?: string | undefined; raw?: unknown }) {
  const all = marketingReferencesOf(kind, scope?.sector, scope?.raw)
    .map((r) => r.id);
  return { judge: all.filter((id) => (evidence[id] ?? []).length > 0),
    notSeen: all.filter((id) => (evidence[id] ?? []).length === 0
      && !unreachable.includes(id)) };
}

const Score = z.number().min(0).max(10).nullable();
const Summary = z.strictObject({ aesthetics: Score, usability: Score,
  originality: Score });
const shape = {
  kind: z.enum([...MARKETING_FLOOR_PIECE_KINDS,
    ...MARKETING_FLOOR_RETIRED_KINDS]),
  /** The piece: a document's key (or artifact), or a site's job. */
  subject: text(1, 120),
  /** The piece's version, as the gate asks for it; a pass of another
   * version does not stand for this one. */
  version: text(1, 60),
  judge: text(1, 80),
  costUsd: z.number().min(0),
  /** Every reference of the kind that has pictures, each judged. */
  references: z.array(z.strictObject({ id: boundedText(1, 80, "id"),
    scores: MarketingFloorScores, originality: Score })),
  /** References of the kind with no pictures: "not seen". */
  notSeen: z.array(text(1, 80)),
  ours: MarketingFloorScores, oursOriginality: Score,
  /** The aspects scored beside the ten points (LEDGER 4nu): ours and
   * each reference's score, by aspect. */
  aspects: z.partialRecord(MarketingExtraAspect, z.strictObject({
    ours: Score, refs: z.record(z.string(), Score) })).default({}),
  /** False: the order holds no Arabic, so that aspect is not scored. */
  arabic: z.boolean().optional(),
  aspectFalls: z.array(z.strictObject({ aspect: z.string(),
    ours: z.number(), floor: z.number() })).default([]),
  /** Motion, interaction, speed and phone are judged from recordings,
   * facts, figures and phone captures (LEDGER 4nt). `liveAbsent`: the
   * evidence marks the aspect absent for every reference, with the
   * reason, so ours needs no score. `liveGaps`: "<id>:<aspect>" (or
   * "ours:<aspect>") that could not be judged (no recording held, no
   * figures); any gap fails. `liveExcused`: the same, where the evidence marks
   * that reference absent on the aspect, with a reason. */
  liveAbsent: z.partialRecord(z.enum(MARKETING_LIVE_ASPECTS),
    text(1, 200)).default({}),
  liveGaps: z.array(text(1, 160)).default([]),
  liveExcused: z.array(text(1, 160)).default([]),
  best: MarketingFloorScores,
  summary: z.strictObject({ ours: Summary, best: Summary }),
  oursOverall: z.number().min(0).max(10),
  falls: z.array(z.strictObject({ criterion: z.enum([
    ...MARKETING_FLOOR_CRITERIA, ...MARKETING_FLOOR_SUMMARIES]),
  ours: z.number(), floor: z.number() })),
  skipped: z.array(z.enum(MARKETING_FLOOR_CRITERIA)),
  notes: z.array(text(1, 300)),
  /** The creative director's rubric (LEDGER 4oh): required of a pass
   * for the kinds it covers, from MARKETING_CD_FROM. */
  cd: MarketingCdVerdict.optional(),
  outcome: z.enum(["pass", "fail"]),
  at: Timestamp,
  /** The judge's talk with the maker (channel `floor-judge`). */
  talk: MarketingConsult.optional(),
  /** The order's number and file the piece was judged under: a release
   * reads them here. */
  jobNumber: MarketingFloorJob.optional(),
  orderFile: text(1, 500).optional(),
  /** A site page judged beside the sector's own references, those
   * bar-compare shows (LEDGER 5af), not the whole list: at least three;
   * one with no picture is named in `notSeen` and does not decide. */
  basis: z.literal("bar").optional(),
};
type Shape = z.infer<z.ZodObject<typeof shape>>;

/** Why a verdict skipped one of the four live aspects of its kind: ours
 * or a reference has no score on one and it is neither a named gap
 * ("ours:<aspect>", "<id>:<aspect>") nor excused by the evidence. Any
 * named gap fails the verdict, so a skipped aspect is never a pass. */
export function marketingVisualLiveProblems(v: Shape): string[] {
  const out: string[] = [];
  const listed = [...v.liveGaps, ...v.liveExcused];
  for (const a of marketingAspectsOf(v.kind)) {
    if (!(MARKETING_LIVE_ASPECTS as readonly string[]).includes(a)
      || v.liveAbsent[a as keyof typeof v.liveAbsent] !== undefined) {
      continue;
    }
    const k = a as keyof Shape["ours"];
    if (v.ours[k] === null && !listed.includes(`ours:${a}`)) {
      out.push(`${a} was skipped on ours`);
    }
    for (const r of v.references) {
      if (r.scores[k] === null && !listed.includes(`${r.id}:${a}`)) {
        out.push(`${a} was skipped on ${r.id}`);
      }
    }
  }
  return out;
}

/** The fewest of the sector's references a page is judged beside. */
export const MARKETING_BAR_LEAST = 3;
const barProblems = (v: Pick<Shape, "kind" | "basis" | "references">) =>
  v.basis === undefined ? []
    : [...(v.kind === "page" ? [] : ["only a site page is judged beside "
      + "the sector's references"]),
    ...(v.references.length >= MARKETING_BAR_LEAST ? [] : ["a page is "
      + `judged beside at least ${MARKETING_BAR_LEAST} of the sector's `
      + `references; this verdict has ${v.references.length}`])];

/** Why a verdict's figures do not follow from its scores; []. */
export function marketingVisualFigureProblems(v: Shape): string[] {
  const c = marketingFloorCompare(v.ours, v.references.map((r) => r.scores),
    { ours: v.oursOriginality, floor: v.references.map((r) =>
      r.originality) });
  const out: string[] = [];
  if (!marketingSameValues(c.best, v.best)) out.push("best is not the highest");
  if (!marketingSameValues(c.summary, v.summary)) out.push("summary is not what the "
    + "scores give");
  if (c.oursOverall !== v.oursOverall) out.push("overall is not the mean");
  if (!marketingSameValues(c.falls, v.falls)) out.push("falls are not what falls short");
  if (!marketingSameValues(c.skipped, v.skipped)) out.push("skipped is not what was "
    + "not judged");
  const af = marketingAspectFalls(v.aspects);
  if (!marketingSameValues(af, v.aspectFalls)) out.push("aspect falls are not what "
    + "falls short");
  const live = marketingVisualLiveProblems(v);
  out.push(...live);
  const pass = c.falls.length === 0 && af.length === 0
    && (v.basis === "bar" || v.notSeen.length === 0)
    && v.references.length > 0 && barProblems(v).length === 0
    && v.liveGaps.length === 0 && live.length === 0
    && marketingCdGateProblems(v).length === 0;
  if (v.outcome !== (pass ? "pass" : "fail")) out.push("the outcome does "
    + "not follow from the falls, the references not seen, the count "
    + "of references judged and the creative-director rubric");
  if (c.skipped.length === MARKETING_FLOOR_CRITERIA.length) {
    out.push("ours was not judged on any point");
  }
  return out;
}

/** Why the references named are not of this kind, or are named twice. */
export function marketingVisualListProblems(v: Shape): string[] {
  if (retired(v.kind)) return [];
  const own = marketingReferencesOf(v.kind).map((r) => r.id);
  const ids = [...v.references.map((r) => r.id), ...v.notSeen];
  const out: string[] = [];
  if (new Set(ids).size !== ids.length) out.push("a reference is listed "
    + "twice");
  out.push(...barProblems(v));
  const odd = v.basis === "bar" ? [] : ids.filter((id) =>
    !own.includes(id));
  if (odd.length > 0) out.push(`not references of ${v.kind}: `
    + odd.join(", "));
  return out;
}

const check = (v: Shape, ctx: z.RefinementCtx) => {
  if (retired(v.kind)) return;
  for (const message of [...marketingVisualListProblems(v),
    ...marketingVisualFigureProblems(v)]) {
    ctx.addIssue({ code: "custom", path: [], message });
  }
};

/** One verdict of the floor beside the whole reference list. */
export const MarketingVisualVerdict = z.strictObject(shape)
  .superRefine(check);
export type MarketingVisualVerdict = z.infer<typeof MarketingVisualVerdict>;

/** As filed on a client's job or order: written once, never changed. */
export const MarketingVisualFiled = z.strictObject({
  client: text(1, 80), ...shape }).superRefine(check);
export type MarketingVisualFiled = z.infer<typeof MarketingVisualFiled>;

export const marketingVisualKey = (v: { kind: string; subject: string;
  version: string; at: string }) =>
  `${v.kind}/${v.subject}/${v.version}/${v.at}`;

/** Why a verdict does not cover the references that have pictures now:
 * each must be judged, each without pictures must be named not seen. */
export function marketingVisualCoverageProblems(v: Pick<Shape, "kind"
  | "references" | "notSeen" | "ours" | "aspects" | "arabic" | "basis">,
evidence: MarketingVisualEvidence,
unreachable?: readonly string[],
scope?: { sector?: string | undefined; raw?: unknown }): string[] {
  if (retired(v.kind)) return [`${v.kind} is judged no more`];
  // the sector's references are not the filed list: their count decides
  if (v.basis === "bar") return barProblems(v);
  const now = marketingVisualState(v.kind, evidence, unreachable, scope);
  const have = v.references.map((r) => r.id);
  const out: string[] = [...marketingCategoryProblems(v.kind, now.judge,
    evidence), ...marketingAspectCoverage(v as never, evidence)];
  const missing = now.judge.filter((id) => !have.includes(id));
  if (missing.length > 0) out.push("not judged beside: "
    + missing.join(", "));
  const unseen = now.notSeen.filter((id) => !v.notSeen.includes(id)
    && !have.includes(id));
  if (unseen.length > 0) out.push("not seen and not named: "
    + unseen.join(", "));
  return out;
}

type Row = Pick<Shape, "kind" | "subject" | "version" | "outcome"
  | "references" | "notSeen" | "ours" | "aspects" | "basis">
  & { at?: string;
  cd?: { pass: boolean } | undefined };

/** Why a piece may not be shown or delivered: no verdict that passed
 * for this kind, subject and version beside every reference that has
 * pictures now. `at` says what is about to happen. */
export function marketingVisualShownProblems(verdicts: Row[],
  want: { kind: MarketingFloorPieceKind; subject: string; version: string;
    sector?: string },
  evidence: MarketingVisualEvidence, at: string,
  unreachable?: readonly string[], raw?: unknown): string[] {
  const name = `${want.kind} ${want.subject} ${want.version}`;
  const own = verdicts.filter((v) => v.kind === want.kind
    && v.subject === want.subject && v.version === want.version
    && v.outcome === "pass" && marketingVerdictCounts(v)
    && marketingCdGateProblems({ kind: v.kind,
      at: v.at ?? "", cd: v.cd }).length === 0);
  if (own.length === 0) return [`floor of the whole list: ${name} has no `
    + `passing verdict; it is not ${at}`];
  const gaps = own.map((v) => marketingVisualCoverageProblems(v, evidence,
    unreachable, { sector: want.sector, raw }));
  if (gaps.some((g) => g.length === 0)) return [];
  return [`floor of the whole list: the passing verdict of ${name} is `
    + `out of date (${gaps[0]?.join("; ")}); it is not ${at}`];
}
