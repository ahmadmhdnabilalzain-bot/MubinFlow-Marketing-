// The floor-guidelines step (LEDGER 4mj, 4lc): the creative director's
// seat studies every floor study file, in full, and writes the
// guidelines; a seat of the other model family checks them against the
// files. Code holds the order and the gates: the schema, the cited
// sites, the two-site rule, no brand named, a verdict on every
// guideline. A refused guideline is a talk the checker ends only on its
// own later verdict, or the managing director rules (floor-guide-
// talks.ts). A site that does not back a guideline is pruned from it
// (floor-guide-prune.ts); only a guideline left below its minimum, or
// refused on a threshold, goes back. Only an accepted set, with no talk
// open, is written.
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
  FLOOR_DRAFT_SHAPE, FLOOR_PATCH_SHAPE, FLOOR_REDO_SHAPE,
  FLOOR_VERDICT_SHAPE, floorHasArabic, floorWriterPrompt, readFloorDraft,
  readFloorPatch, readFloorSaid, readFloorVerdicts, type FloorBack,
  type FloorVerdict,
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
import { floorSentBack,
  floorPrune, type FloorDropped, type FloorPruned,
} from "./floor-guide-prune";
import {
  FloorTalks, FLOOR_RULER_SYSTEM, type FloorTalkAsk,
} from "./floor-guide-talks";
import { FloorBudget } from "./floor-guide-guard";
import {
  floorAnswerLimit, floorExpectOut, MARKETING_FLOOR_LIMITS,
  marketingFloorCheckerCallUsd,
} from "./floor-guide-limits";
import { MARKETING_FLOOR_GATE_FIXES_MAX } from "./floor-guide-limits";
import { marketingUncapped } from "./claude-uncapped";
import {
  FLOOR_DIRECTOR_WRITES, floorAlarmWords, floorKeepDraft, floorStillFails,
  floorWriterConfirms,
} from "./floor-guide-stops";
import { marketingWriteFloorGuidelines } from "./floor-guide-write";
import type { MarketingTalk } from "@payroll/engine/marketing";

export type MarketingFloorGuidelinesIn = {
  root: string; floorDir?: string;
  /** The creative director's seat, on the strongest Gemini model. */
  writer: MarketingCouncilMember;
  /** The web developer's seat, on Claude Opus. */
  checker: MarketingCouncilMember;
  /** The managing director's seat: rules a talk that goes up. */
  ruler: MarketingCouncilMember;
  /** Told when the managing director has to write. */
  alarm?: (words: string) => void;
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
};
export type MarketingFloorGuidelinesRun =
  | { status: "accepted"; guidelines: MarketingFloorGuidelines;
    rounds: MarketingFloorRound[]; costUsd: number; files: string[];
    talks: MarketingTalk[] }
  | { status: "held"; why: string; rounds: MarketingFloorRound[];
    /** "technical" comes back by itself; "seat" waits for a person. */
    heldFor: "technical" | "seat";
    costUsd: number; talks: MarketingTalk[] };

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
  c: Seat, known: Map<string, string>):
  Promise<FloorPruned & { items: FloorVerdict[] }> {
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
  return { ...pruned, items: out };
}

type Step =
  | { next: "again"; back: FloorBack }
  | { next: "accepted"; draft: MarketingFloorDraft }
  | { next: "held"; why: string };

/** The writer's draft of a round: the first in parts when the study is
 * long, else one call; a round back asks for the changes only. */
async function drafted(i: MarketingFloorGuidelinesIn,
  study: MarketingFloorStudy, back: FloorBack | undefined, w: Seat):
  Promise<{ draft: MarketingFloorDraft; said: string }> {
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
    return { draft: readFloorDraft(text), said: "" };
  }
  const sectors = new Set(study.sites.map((s) => s.sector)).size;
  const limit = floorAnswerLimit(floorExpectOut(back?.base === undefined
    ? MARKETING_FLOOR_GENERAL_MAX + sectors * MARKETING_FLOOR_SECTOR_MAX
    : MARKETING_FLOOR_LIMITS.patchMax));
  const shape = back === undefined ? FLOOR_DRAFT_SHAPE
    : back.base === undefined ? FLOOR_REDO_SHAPE : FLOOR_PATCH_SHAPE;
  // only a round back answers a talk, so only it must say something
  return kept(w, floorWriterPrompt(study, back), limit, undefined, shape,
    (t) => ({ said: back === undefined ? "" : readFloorSaid(t),
      draft: back?.base === undefined
        ? readFloorDraft(t) : readFloorPatch(t, back.base) }));
}

/** One round: the writer drafts, the gates and the checker read it. */
async function oneRound(i: MarketingFloorGuidelinesIn,
  study: MarketingFloorStudy, r: MarketingFloorRound,
  back: FloorBack | undefined, signal: AbortSignal,
  budget: FloorBudget, known: Map<string, string>, talks: FloorTalks,
  last: boolean, by = i.writer): Promise<Step> {
  const spend = (usd: number) => { r.costUsd += usd; };
  const w: Seat = { m: by, phase: "floor-guideline",
    system: FLOOR_WRITER_SYSTEM, signal, spend, budget,
    // the director is asked afresh each time, or a held run never moves
    ...(by === i.writer ? keep(i.partsDir, by.model) : {}) };
  let draft: MarketingFloorDraft;
  let said: string;
  try { ({ draft, said } = await drafted(i, study, back, w)); } catch (e) {
    r.problems.push(`the writer gave no usable answer: ${String(e)}`);
    return { next: "held", why: r.problems[0] as string };
  }
  r.problems.push(...codeProblems(draft, study));
  if (r.problems.length > 0) {
    return { next: "again", back: { draft: JSON.stringify(draft),
      why: r.problems, base: draft } };
  }
  draft = talks.apply(draft);
  for (const g of talks.kept()) known.set(g.id, JSON.stringify(g));
  talks.answer(said);
  const c: Seat = { m: i.checker, phase: "review",
    system: FLOOR_CHECKER_SYSTEM, signal, spend, budget,
    ...keep(i.partsDir, i.checker.model) };
  try {
    const pruned = await checked(study, draft, c, known);
    r.refused = pruned.refused;
    r.dropped = pruned.dropped;
    r.checked = true;
    draft = pruned.draft;
    const seats = { writer: w, checker: c, ruler: { ...w, m: i.ruler,
      phase: "review" as const, system: FLOOR_RULER_SYSTEM,
      ...keep(i.partsDir, i.ruler.model) } };
    const say: FloorTalkAsk = (seat, prompt, shape, read) =>
      kept(seats[seat], prompt, undefined, undefined, shape, read);
    // a site pruned from a guideline under talk is not a pass: it goes
    // back with the checker's own reason, and is read again
    const under = new Set(talks.answeredIds());
    const back = pruned.dropped.filter((x) => under.has(x.guideline));
    const sent = [...pruned.refused, ...[...new Set(back.map((x) =>
      x.guideline))].map((id) => floorSentBack(id, back.filter((x) =>
      x.guideline === id)))];
    for (const x of back) known.delete(x.guideline);
    await talks.verdicts(draft, pruned.items, sent, last, say);
    await talks.rule(say);
    draft = talks.apply(draft);
    r.refused = sent.filter((v) => talks.refusedOpen(v.id));
  } catch (e) {
    r.problems.push(`the check gave no usable answer: ${String(e)}`);
    return { next: "held", why: r.problems.at(-1) as string };
  }
  if (r.refused.length === 0) {
    // nothing left to answer, so a talk still open cannot be moved
    if (talks.open().length > 0) {
      return { next: "held", why: "a talk is open with nothing refused" };
    }
    const left = codeProblems(draft, study);
    return left.length === 0 ? { next: "accepted", draft }
      : { next: "held", why: `the rulings leave: ${left.slice(0, 3)
        .join("; ")}` };
  }
  return { next: "again", back: { draft: JSON.stringify(draft), base: draft,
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
  const talks = new FloorTalks(i.now ?? (() => new Date().toISOString()));
  const held = (why: string, heldFor: "technical" | "seat" = "technical"):
    MarketingFloorGuidelinesRun => ({ status: "held", heldFor, rounds,
      costUsd: cost(), talks: talks.all(),
    why: talks.open().length === 0 ? why
      : `${why}; not confirmed, talks still open: ${talks.stuck()}` });
  let sent = 0;
  let slips = 0;
  const directors: string[] = [];
  for (let n = 0; ; n += 1) {
    const r: MarketingFloorRound = { round: n, problems: [], refused: [],
      costUsd: 0, checked: false, dropped: [] };
    rounds.push(r);
    // after its fixes the writer is relieved: the managing director writes
    const byBoss = slips >= MARKETING_FLOOR_GATE_FIXES_MAX + 1;
    const by = byBoss ? i.ruler : i.writer;
    if (byBoss) i.alarm?.(floorAlarmWords(n));
    const s = await oneRound(i, study, r, back, signal, budget,
      known, talks, sent >= MARKETING_FLOOR_ROUNDS_BACK_MAX, by);
    talks.file(i.partsDir);
    if (s.next === "held") return held(s.why);
    if (s.next === "accepted") {
      const no = byBoss ? await confirmedByWriter(i, r, s.draft, signal,
        budget) : null;
      if (no !== null) return held(no, "seat");
      return accept(i, study, s.draft, rounds, sent, cost(), talks);
    }
    if (byBoss) {
      directors.push(floorKeepDraft(i.partsDir, directors.length + 1,
        s.back.draft ?? ""));
      if (directors.length === FLOOR_DIRECTOR_WRITES) {
        return held(floorStillFails(r.checked ? "the checker's findings"
          : "the code gates", s.back.why, directors));
      }
    }
    // A draft that fails a gate was never judged: it is fixed, but it is
    // not a round back (run 11 spent one of four on a made-up site).
    if (r.checked) sent += 1; else slips += 1;
    back = s.back;
  }
}

function confirmedByWriter(i: MarketingFloorGuidelinesIn,
  r: MarketingFloorRound, draft: MarketingFloorDraft, signal: AbortSignal,
  budget: FloorBudget): Promise<string | null> {
  const w: Seat = { m: i.writer, phase: "floor-guideline",
    system: FLOOR_WRITER_SYSTEM, signal, budget,
    spend: (usd: number) => { r.costUsd += usd; },
    ...keep(i.partsDir, i.writer.model) };
  return floorWriterConfirms((p, shape, read) =>
    kept(w, p, undefined, undefined, shape, read), draft);
}

function accept(i: MarketingFloorGuidelinesIn, study: MarketingFloorStudy,
  draft: MarketingFloorDraft, rounds: MarketingFloorRound[], sent: number,
  cost: number, talks: FloorTalks):
  MarketingFloorGuidelinesRun {
  if (talks.open().length > 0) {
    throw new Error(`floor guidelines not written: ${talks.stuck()}`);
  }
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
  return { status: "accepted", guidelines, rounds, costUsd: cost, files,
    talks: talks.all() };
}
