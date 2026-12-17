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
  MARKETING_FLOOR_SECTOR_MAX,
} from "@payroll/contract";
import {
  floorBatches, MARKETING_FLOOR_BATCH_CHARS,
} from "./floor-guide-parts";
import {
  FLOOR_WRITER_SYSTEM, floorGeneralPrompt, floorPromptKey,
  floorSectorsPrompt, floorWriterPrompt,
} from "./floor-guide-prompts";
import type { MarketingFloorStudy } from "./floor-guide-study";

export const MARKETING_FLOOR_LIMITS = {
  /** The relay's time limit, and the margin kept from it. */
  relayMs: 100_000, marginMs: 20_000,
  /** Measured output rate, thinking tokens included. */
  tokensPerSecond: 150,
  /** Thinking allowed beside the answer (the limit "low"). */
  thinkingTokens: 3_000,
  /** One guideline as JSON, in tokens. */
  tokensPerGuideline: 110,
  /** A revision changes at most this many guidelines. */
  patchMax: 30,
  /** Tries a call gets: the member asks again once on a 5xx. */
  attempts: 2,
  /** A repair turn: the bad answer and the faults, no study. */
  repairInTokens: 16_000,
} as const;
const L = MARKETING_FLOOR_LIMITS;

/** The limit on any answer: what ends in time at the measured rate. */
export const marketingFloorMaxOut = (): number => Math.floor(
  (L.relayMs - L.marginMs) / 1000 * L.tokensPerSecond);

export type FloorCall = { name: string;
  kind: "general" | "batch" | "revision"; prompt: string;
  inTokens: number; expectOut: number; sectors: string[] };

const tokens = (s: string) => Math.ceil((FLOOR_WRITER_SYSTEM.length
  + s.length) / 4);
const call = (name: string, kind: FloorCall["kind"], prompt: string,
  guidelines: number, sectors: string[] = []): FloorCall => ({ name, kind,
  prompt, inTokens: tokens(prompt), sectors,
  expectOut: L.thinkingTokens + guidelines * L.tokensPerGuideline });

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

/** Calls whose expected answer would end past the relay's limit. */
export function floorTimeoutProblems(plan: FloorCall[]): string[] {
  const max = marketingFloorMaxOut();
  return plan.filter((c) => c.expectOut > max).map((c) =>
    `${c.name}: an answer of about ${c.expectOut} tokens takes `
    + `${Math.round(c.expectOut / L.tokensPerSecond)} s at `
    + `${L.tokensPerSecond} a second; the relay gives up at `
    + `${L.relayMs / 1000} s. Split it`);
}

export type FloorPrices = { inUsdPerToken: number;
  outUsdPerToken: number };

/** What the whole run costs at worst on the writer's side: every call
 * answered at the full limit, every call tried again, a repair turn
 * for each, and every round back used. A call already saved (resumed)
 * costs nothing. */
export function floorWorstCaseUsd(plan: FloorCall[], p: FloorPrices,
  saved: ReadonlySet<string> = new Set()): number {
  const out = marketingFloorMaxOut() * p.outUsdPerToken;
  const one = (c: FloorCall) => L.attempts * ((c.inTokens
    * p.inUsdPerToken + out) + (L.repairInTokens * p.inUsdPerToken + out));
  const first = plan.filter((c) => c.kind !== "revision" && !saved.has(
    floorPromptKey(c.prompt)));
  const back = plan.filter((c) => c.kind === "revision");
  return [...first, ...back.flatMap((c) =>
    Array<FloorCall>(MARKETING_FLOOR_ROUNDS_BACK_MAX).fill(c))]
    .reduce((t, c) => t + one(c), 0);
}

/** One hash of everything a run depends on: a rehearsal counts for a
 * live run of the same inputs only. */
export function floorInputsHash(s: MarketingFloorStudy,
  plan: FloorCall[], models: { writer: string; checker: string }): string {
  return createHash("sha256").update(JSON.stringify({ study: s.hash,
    prompts: plan.map((c) => floorPromptKey(c.prompt)), models,
    limits: L, rounds: MARKETING_FLOOR_ROUNDS_BACK_MAX })).digest("hex");
}
