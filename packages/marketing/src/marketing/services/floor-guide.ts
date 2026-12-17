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
  floorWriterPrompt, readFloorDraft, readFloorPatch, readFloorVerdicts,
  type FloorBack, type FloorVerdict,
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
  floorDraftInParts, floorPartsKept, MARKETING_FLOOR_ONE_CALL_CHARS,
} from "./floor-guide-parts";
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
      (g) => marketingFloorNamedBrand(g.sentence, s.sites).map((n) =>
        `${g.id}: names ${n}; never name a site or take its brand`))];
}

const allOf = (d: MarketingFloorDraft) => [...d.general,
  ...d.sectors.flatMap((x) => x.guidelines)];

async function ask(m: MarketingCouncilMember, phase: "draft" | "review",
  system: string, prompt: string, signal: AbortSignal) {
  const a = await m.ask({ phase, system, prompt, signal });
  return { text: a.text, costUsd: a.costUsd };
}

type Step =
  | { next: "again"; back: FloorBack }
  | { next: "accepted"; draft: MarketingFloorDraft }
  | { next: "held"; why: string };

/** One round: the writer drafts, the gates and the checker read it. */
async function oneRound(i: MarketingFloorGuidelinesIn,
  study: MarketingFloorStudy, r: MarketingFloorRound,
  back: FloorBack | undefined, signal: AbortSignal): Promise<Step> {
  // a call that gets no answer (a relay timeout on a long draft) is
  // tried once more; the round is not used up, and a second silence
  // holds the run
  const call = async (prompt: string): Promise<string> => {
    for (let go = 0; ; go += 1) {
      try {
        const w = await ask(i.writer, "draft", FLOOR_WRITER_SYSTEM, prompt,
          signal);
        r.costUsd += w.costUsd;
        return w.text;
      } catch (e) {
        if (go === 1) throw e;
      }
    }
  };
  let text: string;
  try {
    const parts = back === undefined && study.files.reduce((n, f) =>
      n + f.text.length, 0) > (i.oneCallChars
      ?? MARKETING_FLOOR_ONE_CALL_CHARS);
    const part = i.partsDir === undefined ? call
      : floorPartsKept(i.partsDir, call);
    text = parts ? await floorDraftInParts(study, part, i.batchChars)
      : await call(floorWriterPrompt(study, back));
  } catch (e) {
    r.problems.push(`the writer gave no answer: ${String(e)}`);
    return { next: "held", why: r.problems[0] as string };
  }
  let draft: MarketingFloorDraft;
  try {
    draft = back?.base === undefined ? readFloorDraft(text)
      : readFloorPatch(text, back.base);
  } catch (e) {
    r.problems.push(e instanceof Error ? e.message : String(e));
    return { next: "again", back: { draft: back?.draft
      ?? text.slice(0, 20_000), why: r.problems,
    ...(back?.base === undefined ? {} : { base: back.base }) } };
  }
  r.problems.push(...codeProblems(draft, study));
  if (r.problems.length > 0) {
    return { next: "again", back: { draft: JSON.stringify(draft),
      why: r.problems, base: draft } };
  }
  try {
    const c = await ask(i.checker, "review", FLOOR_CHECKER_SYSTEM,
      floorCheckerPrompt(study, draft), signal);
    r.costUsd += c.costUsd; r.checked = true;
    r.refused = readFloorVerdicts(c.text, allOf(draft)).filter((v) => !v.ok);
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
