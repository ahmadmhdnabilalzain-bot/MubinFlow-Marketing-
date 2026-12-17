// The floor-guidelines step (LEDGER 4mj, 4lc): the creative director's
// seat studies every floor study file, in full, and writes the
// guidelines; a seat of the other model family checks them against the
// files. Code holds the order and the gates: the schema, the cited
// sites, the two-site rule, no brand named, a verdict on every
// guideline, at most two rounds back to the writer, then held for the
// operator. Only an accepted set is written.
import {
  MARKETING_FLOOR_ROUNDS_BACK_MAX, marketingFloorGuidelineProblems,
  MarketingFloorGuidelines, type MarketingFloorDraft,
} from "@payroll/contract";
import { marketingGulfDate } from "../ports/clock";
import type { MarketingCouncilMember } from "./council-types";
import {
  FLOOR_CHECKER_SYSTEM, FLOOR_WRITER_SYSTEM, floorCheckerPrompt,
  floorHasArabic, floorRepairPrompt, floorWriterPrompt, readFloorDraft,
  readFloorPatch,  readFloorVerdicts, type FloorBack, type FloorVerdict,
} from "./floor-guide-prompts";
import {
  marketingFloorSeatsRefusal, marketingFloorNamedBrand,
  marketingFloorWriterModel,
} from "./floor-guide-seats";
import {
  marketingReadFloorStudy, MARKETING_FLOOR_DIR,
  type MarketingFloorStudy,
} from "./floor-guide-study";
import {
  floorDraftInParts, floorPartsDir, MARKETING_FLOOR_ONE_CALL_CHARS,
} from "./floor-guide-parts";
import { marketingFloorMaxOut } from "./floor-guide-guard";
import { marketingWriteFloorGuidelines } from "./floor-guide-write";

export type MarketingFloorGuidelinesIn = {
  root: string; floorDir?: string;
  /** The creative director's seat, on the strongest Gemini model. */
  writer: MarketingCouncilMember;
  /** A seat of the other model family: the web developer. */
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
        + "guidelines are in English (Gemini never touches Arabic)"] : [])])];
}

const allOf = (d: MarketingFloorDraft) => [...d.general,
  ...d.sectors.flatMap((x) => x.guidelines)];

type Seat = { m: MarketingCouncilMember; phase: "draft" | "review";
  system: string; signal: AbortSignal; maxOut?: number;
  spend: (usd: number) => void };

/** One call of a seat, its cost noted; the answer's length limited so
 * no call can run past the relay's time (LEDGER 4mq). */
async function ask(q: Seat, prompt: string): Promise<string> {
  const a = await q.m.ask({ phase: q.phase, system: q.system, prompt,
    signal: q.signal, ...(q.maxOut === undefined ? {}
      : { maxOutputTokens: q.maxOut }) });
  q.spend(a.costUsd);
  return a.text;
}

/** Reads an answer; one that slips in shape is asked again once as a
 * short repair turn, which uses no round (LEDGER 4mq). */
async function readOrRepair<T>(q: Seat, text: string,
  read: (t: string) => T): Promise<T> {
  try { return read(text); } catch (e) {
    return read(await ask(q, floorRepairPrompt(text, String(
      (e as Error).message))));
  }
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
    const text = await floorDraftInParts(study, (p) => ask(w, p),
      i.batchChars, i.partsDir === undefined ? undefined
        : floorPartsDir(i.partsDir));
    return readFloorDraft(text);
  }
  const text = await ask(w, floorWriterPrompt(study, back));
  return readOrRepair(w, text, (t) => back?.base === undefined
    ? readFloorDraft(t) : readFloorPatch(t, back.base));
}

/** One round: the writer drafts, the gates and the checker read it. */
async function oneRound(i: MarketingFloorGuidelinesIn,
  study: MarketingFloorStudy, r: MarketingFloorRound,
  back: FloorBack | undefined, signal: AbortSignal): Promise<Step> {
  const spend = (usd: number) => { r.costUsd += usd; };
  const w: Seat = { m: i.writer, phase: "draft", system: FLOOR_WRITER_SYSTEM,
    signal, maxOut: marketingFloorMaxOut(), spend };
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
    system: FLOOR_CHECKER_SYSTEM, signal, spend };
  try {
    r.refused = (await readOrRepair(c, await ask(c, floorCheckerPrompt(
      study, draft)), (t) => readFloorVerdicts(t, allOf(draft))))
      .filter((v) => !v.ok);
    r.checked = true;
  } catch (e) {
    r.problems.push(`the checker gave no usable verdicts: ${String(e)}`);
    return { next: "held", why: r.problems.at(-1) as string };
  }
  return r.refused.length === 0 ? { next: "accepted", draft }
    : { next: "again", back: { draft: JSON.stringify(draft), base: draft,
      why: r.refused.map((v) => `${v.id}: ${v.why}`) } };
}

/** Runs the step. Throws only for a wrong seat or no study files; a
 * seat that fails to answer, or a draft that is never good enough,
 * comes back as `held` with the rounds so far. */
export async function marketingFloorGuidelines(i: MarketingFloorGuidelinesIn):
  Promise<MarketingFloorGuidelinesRun> {
  const bad = marketingFloorSeatsRefusal(i.writer, i.checker,
    marketingFloorWriterModel(i.root));
  if (bad !== null) throw new Error(`floor guidelines: ${bad}`);
  const study = marketingReadFloorStudy(i.root,
    i.floorDir ?? MARKETING_FLOOR_DIR);
  const signal = i.signal ?? new AbortController().signal;
  const rounds: MarketingFloorRound[] = [];
  let back: FloorBack | undefined;
  const cost = () => rounds.reduce((t, r) => t + r.costUsd, 0);
  for (let n = 0; n <= MARKETING_FLOOR_ROUNDS_BACK_MAX; n += 1) {
    const r: MarketingFloorRound = { round: n, problems: [], refused: [],
      costUsd: 0, checked: false };
    rounds.push(r);
    const s = await oneRound(i, study, r, back, signal);
    if (s.next === "held") {
      return { status: "held", why: s.why, rounds, costUsd: cost() };
    }
    if (s.next === "accepted") {
      return accept(i, study, s.draft, rounds, cost());
    }
    back = s.back;
  }
  return { status: "held", rounds, costUsd: cost(),
    why: `after ${MARKETING_FLOOR_ROUNDS_BACK_MAX} rounds back the `
      + "guidelines are still refused: held for the operator" };
}

function accept(i: MarketingFloorGuidelinesIn, study: MarketingFloorStudy,
  draft: MarketingFloorDraft, rounds: MarketingFloorRound[], cost: number):
  MarketingFloorGuidelinesRun {
  const date = marketingGulfDate((i.now ?? (() => new Date().toISOString()))());
  const guidelines = MarketingFloorGuidelines.parse({ version: 1,
    studyHash: study.hash, date,
    writer: { vendor: i.writer.vendor, model: i.writer.model },
    checker: { vendor: i.checker.vendor, model: i.checker.model },
    rounds: rounds.length - 1,
    sites: study.sites.map((s) => ({ id: s.id, sector: s.sector })),
    general: draft.general, sectors: draft.sectors });
  const files = marketingWriteFloorGuidelines(i.root, guidelines,
    i.floorDir ?? MARKETING_FLOOR_DIR);
  return { status: "accepted", guidelines, rounds, costUsd: cost, files };
}
