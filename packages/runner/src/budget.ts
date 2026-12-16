// The cost estimate checked before each turn (LEDGER 4kg): a turn is
// priced from what it will carry (the whole context so far, mostly
// from the cache after the first turn) and what it may write. A run
// whose next turn would pass its limit is stopped before that turn is
// paid for. The figure is an estimate in dollars per million tokens;
// the vendor's own total, which the run ends with, is the record.
import { GOOGLE_USAGE_PRICES } from "../../media-gen/src/prices-google-text";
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

// A Gemini model is priced from the gateway's table (micros a token
// is dollars per million), a cached token at the table's cached row.
function geminiPrice(model: string): Price | undefined {
  const i = GOOGLE_USAGE_PRICES.rows[`${model}:in`];
  const o = GOOGLE_USAGE_PRICES.rows[`${model}:out`];
  const c = GOOGLE_USAGE_PRICES.rows[`${model}:cached`];
  return i && o ? { input: i.micros, cacheRead: c?.micros ?? i.micros,
    cacheWrite: i.micros, output: o.micros } : undefined;
}

export const priceOf = (model: string): Price =>
  geminiPrice(model) ?? PRICES.find(([re]) => re.test(model))?.[1] ?? TOP;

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
  spentMicros(): number {
    const u = this.usage;
    return Math.round(u.inputTokens * this.p.input
      + u.cachedTokens * this.p.cacheRead + u.outputTokens * this.p.output);
  }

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

  /** Whether the next turn would take the run past its limit. */
  wouldPass(): boolean {
    return this.spentMicros() + this.nextMicros() > this.limits.maxCostMicros;
  }

  /** The words for the run's record. */
  why(): string {
    return `limit: cost estimate (spent ${this.spentMicros()}, next turn `
      + `${this.nextMicros()}, limit ${this.limits.maxCostMicros} micro-USD)`;
  }
}
