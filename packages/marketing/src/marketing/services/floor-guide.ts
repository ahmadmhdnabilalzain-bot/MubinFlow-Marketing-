// The floor-guidelines step (LEDGER 4mj, 4lc): the creative director's
// seat studies every floor study file, in full, and writes the
// guidelines; a seat of the other model family checks them against the
// files. Code holds the order and the gates: the schema, the cited
// sites, the two-site rule, no brand named, a verdict on every
// guideline, at most four rounds back to the writer, then held for the
// operator. A site that does not back a guideline is pruned from it
// (floor-guide-prune.ts); only a guideline left below its minimum, or
// refused on a threshold, goes back. Only an accepted set is written.
import {
  MARKETING_FLOOR_GENERAL_MAX, MARKETING_FLOOR_ROUNDS_BACK_MAX,
  MARKETING_FLOOR_SECTOR_MAX, marketingFloorGuidelineProblems,
  MarketingFloorGuidelines, type MarketingFloorDraft,
} from "@payroll/contract";
import { marketingGulfDate } from "../ports/clock";
import type {
  MarketingCouncilAsk, MarketingCouncilMember,
} from "./council-types";
import {
  FLOOR_CHECKER_SYSTEM, FLOOR_WRITER_SYSTEM, floorCheckBatchPrompt,
  FLOOR_DRAFT_SHAPE, FLOOR_PATCH_SHAPE, FLOOR_VERDICT_SHAPE,
  floorHasArabic, floorWriterPrompt, readFloorDraft,
  readFloorPatch,  readFloorVerdicts, type FloorBack, type FloorVerdict,
} from "./floor-guide-prompts";
import {
  marketingFloorSeatsRefusal, marketingFloorNamedBrand,
} from "./floor-guide-seats";
import {
  marketingReadFloorStudy, MARKETING_FLOOR_DIR,
  type MarketingFloorStudy,
} from "./floor-guide-study";
import {
  floorDraftInParts, floorKeptPart, floorPartsDir, type PartStore,
  MARKETING_FLOOR_ONE_CALL_CHARS,
} from "./floor-guide-parts";
import { floorAllGuidelines, floorCheckBatches } from "./floor-guide-check";
import {
  floorPrune, type FloorDropped, type FloorPruned,
} from "./floor-guide-prune";
import { FloorBudget } from "./floor-guide-guard";
import {
  floorAnswerLimit, floorExpectOut, MARKETING_FLOOR_LIMITS,
  marketingFloorCheckerCallUsd,
} from "./floor-guide-limits";
import { MARKETING_FLOOR_GATE_FIXES_MAX } from "./floor-guide-limits";
import { marketingUncapped } from "./claude-uncapped";
import { marketingWriteFloorGuidelines } from "./floor-guide-write";

export type MarketingFloorGuidelinesIn = {
  root: string; floorDir?: string;
  /** The creative director's seat, on the strongest Gemini model. */
  writer: MarketingCouncilMember;
  /** The web developer's seat, on Claude Opus. */
  checker: MarketingCouncilMember;
  /** The instant now, ISO; a test sets its own. */
  now?: () => string;
  signal?: AbortSignal;
  /** A study longer than this is drafted in parts; a test sets it. */
  oneCallChars?: number;
  batchChars?: number;
  /** Answered parts of the first draft are kept here, to resume. */
  partsDir?: string;
};

/** What one round did, kept so a held run can be read. */
export type MarketingFloorRound = {
  round: number; problems: string[]; refused: FloorVerdict[];
  costUsd: number; checked: boolean;
  /** The sites pruned from guidelines this round, with the reason. */
  dropped: FloorDropped[];
  /** Guidelines still refused after the last round back, dropped from
   * the set (each with the checker's reason). */
  droppedAtEnd: { guideline: string; why: string }[];
};
export type MarketingFloorGuidelinesRun =
  | { status: "accepted"; guidelines: MarketingFloorGuidelines;
    rounds: MarketingFloorRound[]; costUsd: number; files: string[] }
  | { status: "held"; why: string; rounds: MarketingFloorRound[];
    costUsd: number };

/** Gates that need no judgement: the schema's own, and no site named. */
function codeProblems(d: MarketingFloorDraft, s: MarketingFloorStudy):
  string[] {
  return [...marketingFloorGuidelineProblems(d, s.sites),
    ...[...d.general, ...d.sectors.flatMap((x) => x.guidelines)].flatMap(
      (g) => [...marketingFloorNamedBrand(g.sentence, s.sites).map((n) =>
        `${g.id}: names ${n}; never name a site or take its brand`),
      ...(floorHasArabic(g.sentence) ? [`${g.id}: Arabic script; the `
        + "guidelines are in English"] : [])])];
}

type Seat = { m: MarketingCouncilMember;
  phase: MarketingCouncilAsk["phase"]; system: string; signal: AbortSignal;
  spend: (usd: number) => void; budget: FloorBudget;
  /** Answers that read are kept here, to resume without paying. */
  store?: PartStore };

/** One call of a seat, its cost noted and its answer limited so it ends
 * before a call's time ends (LEDGER 4mq). A call that fails (a 5xx, a
 * timeout) takes one from the run's failure budget and is asked again;
 * the call that finds the budget used holds the run. */
async function ask(q: Seat, prompt: string, limit?: number,
  usd?: number): Promise<string> {
  for (;;) {
    try {
      const a = await q.m.ask({ phase: q.phase, system: q.system, prompt,
        signal: q.signal, ...(limit === undefined ? {}
          : { maxOutputTokens: limit }),
        // LEDGER 4nd: no cost ceiling on a Claude call
        ...(usd === undefined || marketingUncapped(q.m.vendor) ? {}
          : { maxCostUsd: usd }) });
      q.spend(a.costUsd);
      return a.text;
    } catch (e) { q.budget.take(String((e as Error).message)); }
  }
}

const keep = (dir: string | undefined, model: string):
  { store?: PartStore } => dir === undefined ? {}
  : { store: floorPartsDir(dir, model) };

/** A seat's answer, kept the moment it reads (LEDGER 4mq): asked only
 * when no kept answer to the same question reads. */
const kept = <T>(q: Seat, prompt: string, limit: number | undefined,
  usd: number | undefined, shape: string, read: (t: string) => T):
  Promise<T> => floorKeptPart((p, n) => ask(q, p, n, usd),
  { ...(q.store === undefined ? {} : { store: q.store }),
    slip: (why) => q.budget.take(why) }, prompt, limit, shape, read);

/** The checker's verdicts on a draft: one call for each batch (the
 * study of the cited sites only), each held to its ceiling. A guideline
 * already found good as it stands is not read again. The sites that do
 * not back a guideline are then pruned from it, in code, from the
 * answers as given, so a resumed run asks nothing again. */
async function checked(study: MarketingFloorStudy, d: MarketingFloorDraft,
  c: Seat, known: Map<string, string>): Promise<FloorPruned> {
  const out: FloorVerdict[] = [];
  for (const b of floorCheckBatches(study, d, known)) {
    const prompt = floorCheckBatchPrompt(b);
    const usd = marketingFloorCheckerCallUsd(prompt.length);
    out.push(...await kept(c, prompt, undefined, usd,
      FLOOR_VERDICT_SHAPE, (t) => readFloorVerdicts(t, b.items)));
  }
  const sectorSites = new Map<string, number>();
  for (const s of study.sites) {
    sectorSites.set(s.sector, (sectorSites.get(s.sector) ?? 0) + 1);
  }
  const pruned = floorPrune(d, out, sectorSites);
  for (const g of pruned.good) known.set(g.id, JSON.stringify(g));
  return pruned;
}

type Step =
  | { next: "again"; back: FloorBack }
  | { next: "accepted"; draft: MarketingFloorDraft }
  | { next: "held"; why: string };

/** The writer's draft of a round: the first in parts when the study is
 * long, else one call; a round back asks for the changes only. */
async function drafted(i: MarketingFloorGuidelinesIn,
  study: MarketingFloorStudy, back: FloorBack | undefined, w: Seat):
  Promise<MarketingFloorDraft> {
  const long = back === undefined && study.files.reduce((n, f) =>
    n + f.text.length, 0) > (i.oneCallChars
    ?? MARKETING_FLOOR_ONE_CALL_CHARS);
  if (long) {
    const text = await floorDraftInParts(study, (p, n) => ask(w, p, n), {
      ...(i.batchChars === undefined ? {} : { batchChars: i.batchChars }),
      ...(i.partsDir === undefined ? {}
        : { store: floorPartsDir(i.partsDir,
          i.writer.model) }),
      slip: (why) => w.budget.take(why) });
    return readFloorDraft(text);
  }
  const sectors = new Set(study.sites.map((s) => s.sector)).size;
  const limit = floorAnswerLimit(floorExpectOut(back?.base === undefined
    ? MARKETING_FLOOR_GENERAL_MAX + sectors * MARKETING_FLOOR_SECTOR_MAX
    : MARKETING_FLOOR_LIMITS.patchMax));
  const shape = back?.base === undefined ? FLOOR_DRAFT_SHAPE
    : FLOOR_PATCH_SHAPE;
  return kept(w, floorWriterPrompt(study, back), limit, undefined, shape,
    (t) => back?.base === undefined
      ? readFloorDraft(t) : readFloorPatch(t, back.base));
}

/** One round: the writer drafts, the gates and the checker read it. */
async function oneRound(i: MarketingFloorGuidelinesIn,
  study: MarketingFloorStudy, r: MarketingFloorRound,
  back: FloorBack | undefined, signal: AbortSignal,
  budget: FloorBudget, known: Map<string, string>): Promise<Step> {
  const spend = (usd: number) => { r.costUsd += usd; };
  const w: Seat = { m: i.writer, phase: "floor-guideline",
    system: FLOOR_WRITER_SYSTEM, signal, spend, budget,
    ...keep(i.partsDir, i.writer.model) };
  let draft: MarketingFloorDraft;
  try { draft = await drafted(i, study, back, w); } catch (e) {
    r.problems.push(`the writer gave no usable answer: ${String(e)}`);
    return { next: "held", why: r.problems[0] as string };
  }
  r.problems.push(...codeProblems(draft, study));
  if (r.problems.length > 0) {
    return { next: "again", back: { draft: JSON.stringify(draft),
      why: r.problems, base: draft } };
  }
  const c: Seat = { m: i.checker, phase: "review",
    system: FLOOR_CHECKER_SYSTEM, signal, spend, budget,
    ...keep(i.partsDir, i.checker.model) };
  try {
    const pruned = await checked(study, draft, c, known);
    r.refused = pruned.refused;
    r.dropped = pruned.dropped;
    r.checked = true;
    draft = pruned.draft;
  } catch (e) {
    r.problems.push(`the checker gave no usable verdicts: ${String(e)}`);
    return { next: "held", why: r.problems.at(-1) as string };
  }
  return r.refused.length === 0 ? { next: "accepted", draft }
    : { next: "again", back: { draft: JSON.stringify(draft), base: draft,
      why: r.refused.map((v) => `${v.id}: ${v.why} | as it stands: `
        + JSON.stringify(floorAllGuidelines(draft).find((g) =>
          g.id === v.id))) } };
}

/** Runs the step. Throws only for a wrong seat or no study files; a
 * seat that fails to answer, or a draft that is never good enough,
 * comes back as `held` with the rounds so far. */
export async function marketingFloorGuidelines(i: MarketingFloorGuidelinesIn):
  Promise<MarketingFloorGuidelinesRun> {
  const bad = marketingFloorSeatsRefusal(i.writer, i.checker);
  if (bad !== null) throw new Error(`floor guidelines: ${bad}`);
  const study = marketingReadFloorStudy(i.root,
    i.floorDir ?? MARKETING_FLOOR_DIR);
  const signal = i.signal ?? new AbortController().signal;
  const rounds: MarketingFloorRound[] = [];
  const budget = new FloorBudget();
  const known = new Map<string, string>();
  let back: FloorBack | undefined;
  const cost = () => rounds.reduce((t, r) => t + r.costUsd, 0);
  let sent = 0;
  let slips = 0;
  for (let n = 0; ; n += 1) {
    const r: MarketingFloorRound = { round: n, problems: [], refused: [],
      costUsd: 0, checked: false, dropped: [],
      droppedAtEnd: [] };
    rounds.push(r);
    const s = await oneRound(i, study, r, back, signal, budget,
      known);
    if (s.next === "held") {
      return { status: "held", why: s.why, rounds, costUsd: cost() };
    }
    if (s.next === "accepted") {
      return accept(i, study, s.draft, rounds, sent, cost());
    }
    // A draft that fails a gate was never judged: it is fixed, but it is
    // not a round back (run 11 spent one of four on a made-up site).
    if (r.checked) sent += 1; else slips += 1;
    if (sent > MARKETING_FLOOR_ROUNDS_BACK_MAX) {
      return dropAtEnd(i, study, rounds, s.back, cost());
    }
    if (slips > MARKETING_FLOOR_GATE_FIXES_MAX) {
      return { status: "held", rounds, costUsd: cost(),
        why: `after ${MARKETING_FLOOR_GATE_FIXES_MAX} fixes the draft still `
          + `fails the gates: ${r.problems.slice(0, 3).join("; ")}` };
    }
    back = s.back;
  }
}

const heldStill = (rounds: MarketingFloorRound[], costUsd: number,
  more = ""): MarketingFloorGuidelinesRun => ({ status: "held", rounds,
  costUsd, why: `after ${MARKETING_FLOOR_ROUNDS_BACK_MAX} rounds back the `
    + `guidelines are still refused: held for the operator${more}` });

/** After the last round back, a guideline still refused is dropped from
 * the set, in code, only if every point and sector stays covered at its
 * minimum (the gates say so); else the run stays held. */
function dropAtEnd(i: MarketingFloorGuidelinesIn, study: MarketingFloorStudy,
  rounds: MarketingFloorRound[], back: FloorBack, cost: number):
  MarketingFloorGuidelinesRun {
  const last = rounds.at(-1) as MarketingFloorRound;
  const gone = new Set(last.refused.map((v) => v.id));
  const base = back.base as MarketingFloorDraft;
  const draft = { general: base.general.filter((g) => !gone.has(g.id)),
    sectors: base.sectors.map((s) => ({ sector: s.sector,
      guidelines: s.guidelines.filter((g) => !gone.has(g.id)) }))
      .filter((s) => s.guidelines.length > 0) };
  const left = marketingFloorGuidelineProblems(draft, study.sites);
  if (left.length > 0) {
    return heldStill(rounds, cost, ` (dropping ${[...gone].join(", ")} `
      + `leaves: ${left.slice(0, 3).join("; ")})`);
  }
  last.droppedAtEnd = last.refused.map((v) => ({ guideline: v.id,
    why: v.why }));
  return accept(i, study, draft, rounds,
    MARKETING_FLOOR_ROUNDS_BACK_MAX, cost);
}

function accept(i: MarketingFloorGuidelinesIn, study: MarketingFloorStudy,
  draft: MarketingFloorDraft, rounds: MarketingFloorRound[], sent: number,
  cost: number):
  MarketingFloorGuidelinesRun {
  const date = marketingGulfDate((i.now ?? (() => new Date().toISOString()))());
  const guidelines = MarketingFloorGuidelines.parse({ version: 1,
    studyHash: study.hash, date,
    writer: { vendor: i.writer.vendor, model: i.writer.model },
    checker: { vendor: i.checker.vendor, model: i.checker.model },
    rounds: sent,
    sites: study.sites.map((s) => ({ id: s.id, sector: s.sector })),
    general: draft.general, sectors: draft.sectors });
  const files = marketingWriteFloorGuidelines(i.root, guidelines,
    i.floorDir ?? MARKETING_FLOOR_DIR);
  return { status: "accepted", guidelines, rounds, costUsd: cost, files };
}
