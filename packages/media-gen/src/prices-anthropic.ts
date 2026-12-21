// Claude prices for the usage gateway: the floor-guidelines seats run on
// Claude (LEDGER 4mu). Plain input and output, as the rate card in
// skills/costing-analyst/frameworks/rate-card.md holds them (read
// 2026-12-14, and again 2026-12-20, the figures unchanged). A dollar
// per million tokens is the same number as micros
// per token.
import type { PriceTable } from "./prices";

/** A table of a provider the media tools do not call: only the usage
 * gateway reads it. */
type UsageTable = Omit<PriceTable, "provider"> & { provider: "anthropic" };

const P = "https://platform.claude.com/docs/en/about-claude/pricing";
const row = (micros: number, unit: string, note: string) =>
  ({ micros, unit, source: P, note });

/** Cache and batch rows of one model, in USD per million tokens. */
const cache = (m: string, w5: number, w1: number, rd: number,
  bin: number, bout: number) => ({
  [`${m}:cache-write-5m`]: row(w5, "cache write token, 5 minutes",
    `USD ${w5} per million`),
  [`${m}:cache-write-1h`]: row(w1, "cache write token, 1 hour",
    `USD ${w1} per million`),
  [`${m}:cache-read`]: row(rd, "cache read token", `USD ${rd} per million`),
  [`${m}:batch-in`]: row(bin, "batch input token",
    `USD ${bin} per million (half rate)`),
  [`${m}:batch-out`]: row(bout, "batch output token",
    `USD ${bout} per million (half rate)`),
});

export const ANTHROPIC_USAGE_PRICES: UsageTable = {
  provider: "anthropic", currency: "USD", readAt: "2026-12-20",
  rows: {
    // 5.6 rows: read 2026-12-21 from the same page. The 5.5 rows stay:
    // past spend is costed with them.
    "claude-sonnet-5-6:in": row(2, "input token", "USD 2 per million"),
    "claude-sonnet-5-6:out": row(10, "output token", "USD 10 per million"),
    "claude-opus-5-6:in": row(4, "input token", "USD 4 per million"),
    "claude-opus-5-6:out": row(20, "output token", "USD 20 per million"),
    "claude-sonnet-5-5:in": row(2, "input token", "USD 2 per million"),
    "claude-sonnet-5-5:out": row(10, "output token", "USD 10 per million"),
    "claude-opus-5-5:in": row(4, "input token", "USD 4 per million"),
    "claude-opus-5-5:out": row(20, "output token", "USD 20 per million"),
    // LEDGER 4nc: Haiku sits on mechanical seats only.
    "claude-haiku-5-5:in": row(0.1, "input token", "USD 0.10 per million"),
    "claude-haiku-5-5:out": row(0.5, "output token",
      "USD 0.50 per million"),
    // Read 2026-12-20 from the same page (LEDGER 4ro): cache writes
    // (5 minute and 1 hour), cache reads, the Batch API at half rate
    // (Haiku up to 100,000 prompt tokens) and web search. The page
    // leaves the Sonnet and Opus cache-read cell blank and says "all
    // other models use the standard 0.1x multiplier": read at 0.1x.
    ...cache("claude-sonnet-5-5", 2.5, 4, 0.2, 1, 5),
    ...cache("claude-opus-5-5", 5, 8, 0.4, 2, 10),
    // 5.6 cache reads are 0.05 of input (the page, 2026-12-21).
    ...cache("claude-sonnet-5-6", 2.5, 4, 0.1, 1, 5),
    ...cache("claude-opus-5-6", 5, 8, 0.2, 2, 10),
    ...cache("claude-haiku-5-5", 0.125, 0.2, 0.01, 0.05, 0.25),
    "web_search:request": { micros: 10_000, unit: "search", source: P,
      note: "USD 10 per 1,000 searches, on top of tokens; a failed "
        + "search is not billed; web fetch has no extra charge" },
  },
};
