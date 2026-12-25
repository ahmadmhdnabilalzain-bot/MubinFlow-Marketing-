// The cost estimate of a run (LEDGER 4kg, 4ui): a turn is priced from
// what it will carry (the whole context so far, mostly from the cache
// after the first turn) and what it may write. It is an expectation,
// never a limit: no money cap stops or refuses a Claude run (4ui). A run
// that costs over its expectation is flagged with the reason, in its end
// record. The figure is an estimate in dollars per million tokens; the
// vendor's own total, which the run ends with, is the record.
import type { RunLimits, RunUsage } from "./types";

type Price = { input: number; cacheRead: number; cacheWrite: number;
  output: number };

// Dollars per million tokens. An unknown model is priced as the top
// one, so that an estimate is never low for want of a name.
const PRICES: [RegExp, Price][] = [
  [/haiku/i, { input: 1, cacheRead: 0.1, cacheWrite: 1.25, output: 5 }],
  [/sonnet/i, { input: 3, cacheRead: 0.3, cacheWrite: 3.75, output: 15 }],
];
const TOP: Price = { input: 15, cacheRead: 1.5, cacheWrite: 18.75,
  output: 75 };

/** Characters per token, low on purpose: JSON and Arabic run dense. */
export const CHARS_PER_TOKEN = 3;
/** What one turn may write, in tokens, for the estimate. */
export const OUT_TOKENS = 1500;

export const priceOf = (model: string): Price =>
  PRICES.find(([re]) => re.test(model))?.[1] ?? TOP;

/** The price of tokens used, in micro-dollars. Input counts what was
 * written to the cache too, which is priced as a write. */
export function costOf(p: Price, u: RunUsage): number {
  const written = u.cacheWriteTokens ?? 0;
  return Math.round(Math.max(0, u.inputTokens - written) * p.input
    + written * p.cacheWrite + u.cachedTokens * p.cacheRead
    + u.outputTokens * p.output);
}

const tokens = (chars: number) => Math.ceil(chars / CHARS_PER_TOKEN);

/** Keeps the account of one run. */
export class Budget {
  private readonly p: Price;
  private contextChars: number;
  private newChars = 0;
  private turns = 0;
  private usage: RunUsage = { inputTokens: 0, outputTokens: 0,
    cachedTokens: 0 };

  /** `startChars`: system prompt, tool definitions, first message. */
  constructor(private readonly limits: RunLimits, model: string,
    startChars: number) {
    this.p = priceOf(model);
    this.contextChars = startChars;
  }

  /** Something the next turn will carry: a tool's answer. */
  carry(chars: number): void { this.newChars += chars; }

  /** A turn has been paid for: the usage so far, as the session says. */
  turn(u: RunUsage): void {
    this.turns += 1;
    this.usage = u;
    this.contextChars += this.newChars;
    this.newChars = 0;
  }

  /** What the run has cost so far, in micro-dollars, from usage. */
  spentMicros(): number { return costOf(this.p, this.usage); }

  /** What the next turn will cost at most, in micro-dollars. */
  nextMicros(): number {
    const first = this.turns === 0;
    const ctx = tokens(this.contextChars);
    const fresh = tokens(this.newChars);
    const read = first ? 0 : ctx * this.p.cacheRead;
    const write = first ? ctx * this.p.cacheWrite : 0;
    return Math.round(read + write + fresh * this.p.input
      + OUT_TOKENS * this.p.output);
  }

  /** What the run was expected to cost, in micro-dollars: the figure
   * its caller gave (`maxCostMicros`, an expectation only, LEDGER 4ui). */
  expectedMicros(): number { return this.limits.maxCostMicros; }
}

/** A run is flagged when it cost over this times what it was expected
 * to (more than 50 percent over, LEDGER 4ui). */
export const FLAG_RATIO = 1.5;

/** Why a run cost more than expected, from its own usage, or undefined
 * when it is within expectation. Nothing here stops a run. */
export function costFlag(expected: number, actual: number, turns: number,
  u: RunUsage, cacheWrite = 0): string | undefined {
  if (!Number.isFinite(expected) || expected <= 0
    || actual <= expected * FLAG_RATIO) return undefined;
  const why: string[] = [];
  const input = u.inputTokens + u.cachedTokens + cacheWrite;
  if (cacheWrite > 0 && cacheWrite >= input / 2) why.push("cold cache "
    + `write (${cacheWrite} of ${input} input tokens written to cache)`);
  if (u.outputTokens > OUT_TOKENS * Math.max(1, turns)) why.push("output "
    + `longer than expected (${u.outputTokens} tokens over ${turns} `
    + "turns)");
  if (turns > 1 && why.length === 0) why.push(`${turns} turns, each `
    + "carrying the whole context again");
  if (why.length === 0) why.push("no single cause in the usage");
  return `cost ${actual} micro-USD over the expected ${expected}: `
    + why.join("; ");
}
