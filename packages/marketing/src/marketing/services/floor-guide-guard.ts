// The plan of a floor-guidelines run, and what can stop it (LEDGER 4mq):
// every call the run may make, how long its answer is expected to be,
// and what the whole run costs at worst. A relay gives up on a call
// that runs past about 100 seconds (HTTP 524, measured 17 Dec on
// gemini-4-neon: 17 to 19k tokens in 110 to 125 s, about 150 tokens a
// second with the thinking limit off). So no call is allowed an answer
// that long: each is given a limit on its answer that ends it in time,
// and a plan with a call whose expected answer is longer is refused.
import { createHash } from "node:crypto";
import {
  MARKETING_FLOOR_GENERAL_MAX, MARKETING_FLOOR_ROUNDS_BACK_MAX,
  MARKETING_FLOOR_SECTOR_MAX, MARKETING_FLOOR_SITES_MAX,
} from "@payroll/contract";
import {
  floorBatches, MARKETING_FLOOR_BATCH_CHARS,
} from "./floor-guide-parts";
import {
  FLOOR_WRITER_SYSTEM, floorGeneralPrompt, floorPromptKey,
  floorSectorsPrompt, floorWriterPrompt,
} from "./floor-guide-prompts";
import {
  floorAnswerLimit, floorExpectOut, MARKETING_FLOOR_GATE_FIXES_MAX,
  MARKETING_FLOOR_LIMITS, marketingFloorCheckerCallUsd,
  marketingFloorMaxOut,
} from "./floor-guide-limits";
import { MARKETING_FLOOR_CHECK_BATCH_CHARS } from "./floor-guide-check";
import { floorTalkCalls } from "./floor-guide-talk-cost";
import {
  marketingFloorSections, type MarketingFloorStudy,
} from "./floor-guide-study";

const L = MARKETING_FLOOR_LIMITS;

export {
  floorAnswerLimit, floorExpectOut, MARKETING_FLOOR_LIMITS,
  marketingFloorCheckerCallUsd, marketingFloorMaxOut,
} from "./floor-guide-limits";
export type FloorCall = { name: string;
  kind: "general" | "batch" | "revision"; prompt: string;
  inTokens: number; expectOut: number; limit: number; sectors: string[] };

const tokens = (s: string) => Math.ceil((FLOOR_WRITER_SYSTEM.length
  + s.length) / 4);
const call = (name: string, kind: FloorCall["kind"], prompt: string,
  guidelines: number, sectors: string[] = []): FloorCall => ({ name, kind,
  prompt, inTokens: tokens(prompt), sectors,
  expectOut: floorExpectOut(guidelines),
  limit: floorAnswerLimit(floorExpectOut(guidelines)) });

/** Every writer call the run may make: the general guidelines, a batch
 * for each group of sectors, and the revision of a round back. */
export function floorPlan(s: MarketingFloorStudy,
  batchChars: number = MARKETING_FLOOR_BATCH_CHARS): FloorCall[] {
  return [call("general", "general", floorGeneralPrompt(s),
    MARKETING_FLOOR_GENERAL_MAX),
  ...floorBatches(s, batchChars).map((b, i) => call(`batch ${i + 1}`,
    "batch", floorSectorsPrompt(b, []),
    b.sectors.length * MARKETING_FLOOR_SECTOR_MAX, b.sectors)),
  call("revision", "revision", floorWriterPrompt(s, { draft: "{}",
    why: [], base: { general: [], sectors: [] } }), L.patchMax)];
}

/** Calls whose expected answer would end past a call's time. */
export function floorTimeoutProblems(plan: FloorCall[]): string[] {
  const max = marketingFloorMaxOut();
  return plan.filter((c) => c.expectOut > max || c.limit > max).map((c) =>
    `${c.name}: an answer of about ${c.expectOut} tokens takes `
    + `${Math.round(c.expectOut / L.tokensPerSecond)} s at `
    + `${L.tokensPerSecond} a second; a call is given `
    + `${L.callMs / 1000} s. Split it`);
}

export type FloorPrices = { inUsdPerToken: number;
  outUsdPerToken: number };

/** The ceilings of the checker's calls, planned as the draft will need
 * them: the first check packs the sections of every site (all of them,
 * the worst), and each round back re-reads what the changed guidelines
 * cite: at most 12 guidelines of at most 4 sites each, packed the same
 * way. A call also carries up to 12,000 characters of items. Each
 * ceiling is 1.5 times the measured cost of that many characters. */
export function floorCheckerCeilings(s: MarketingFloorStudy): number[] {
  const own = 12_000;
  const sizes = s.files.flatMap((f) => [...marketingFloorSections(f)
    .values()].map((t) => t.length));
  const calls = (n: number[]) => packed(n, MARKETING_FLOOR_CHECK_BATCH_CHARS)
    .map((c) => marketingFloorCheckerCallUsd(c + own));
  const avg = sizes.reduce((t, n) => t + n, 0) / Math.max(1, sizes.length);
  const back = Array<number>(Math.min(sizes.length, MARKETING_FLOOR_LIMITS
    .patchMax * MARKETING_FLOOR_SITES_MAX)).fill(Math.ceil(avg));
  return [...calls(sizes), ...Array<number>(MARKETING_FLOOR_ROUNDS_BACK_MAX)
    .fill(0).flatMap(() => calls(back)), ...floorTalkCalls().claudeUsd];
}

/** The characters of each batch when sections of these sizes are packed
 * in order to a maximum, as the checker's batches are. */
const packed = (sizes: number[], max: number): number[] => {
  const out: number[] = [];
  for (const n of sizes) {
    if (out.length === 0 || (out.at(-1) as number) + n > max) out.push(n);
    else out[out.length - 1] = (out.at(-1) as number) + n;
  }
  return out;
};

/** What the run costs at worst, in one total against one cap (LEDGER
 * 4mm, 4mq): every planned writer call at its answer limit (the
 * revision once for each round back allowed), every planned checker
 * call at its ceiling, and the run's failure budget spent again on the
 * dearest call of either, and the writer's confirmation of each round of
 * rulings. A call already kept (resumed) is not planned. */
export function floorWorstCaseUsd(plan: FloorCall[], p: FloorPrices,
  saved: ReadonlySet<string> = new Set(), checker: number[] = []): number {
  const cost = (c: FloorCall) => c.inTokens * p.inUsdPerToken
    + c.limit * p.outUsdPerToken;
  const first = plan.filter((c) => c.kind !== "revision"
    && !saved.has(floorPromptKey(c.prompt)));
  const back = plan.filter((c) => c.kind === "revision").flatMap((c) =>
    Array<FloorCall>(MARKETING_FLOOR_ROUNDS_BACK_MAX
      + MARKETING_FLOOR_GATE_FIXES_MAX).fill(c));
  const dearest = Math.max(0, ...plan.map(cost), ...checker);
  const confirms = floorTalkCalls().writer.reduce((t, c) => t
    + c.inTokens * p.inUsdPerToken + c.limit * p.outUsdPerToken, 0);
  return [...first, ...back].reduce((t, c) => t + cost(c), 0) + confirms
    + checker.reduce((t, c) => t + c, 0) + L.failureBudget * dearest;
}

/** The checker's calls added up, apart from the writer's. */
export const marketingFloorCheckerCeilingUsd = (s: MarketingFloorStudy):
  number => floorCheckerCeilings(s).reduce((t, c) => t + c, 0);

/** The failures a run may take (LEDGER 4mq): one budget for the whole
 * run, shared by every call; one more than it holds stops the run. */
export class FloorBudget {
  used = 0;
  take(why: string): void {
    if (this.used >= L.failureBudget) {
      throw new Error(`the run's failure budget of ${L.failureBudget} is `
        + `used; held (${why.slice(0, 200)})`);
    }
    this.used += 1;
  }
}

/** One hash of everything a run depends on: a rehearsal counts for a
 * live run of the same inputs only. */
export function floorInputsHash(s: MarketingFloorStudy,
  plan: FloorCall[], models: { writer: string; checker: string }): string {
  return createHash("sha256").update(JSON.stringify({ study: s.hash,
    prompts: plan.map((c) => floorPromptKey(c.prompt)), models,
    limits: L, rounds: MARKETING_FLOOR_ROUNDS_BACK_MAX })).digest("hex");
}
