// Claude prices for the usage gateway: the floor-guidelines seats run on
// Claude (LEDGER 4mu). Plain input and output, as the rate card in
// skills/costing-analyst/frameworks/rate-card.md holds them (read
// 2026-12-14). A dollar per million tokens is the same number as micros
// per token.
import type { PriceTable } from "./prices";

/** A table of a provider the media tools do not call: only the usage
 * gateway reads it. */
type UsageTable = Omit<PriceTable, "provider"> & { provider: "anthropic" };

const P = "https://platform.claude.com/docs/en/about-claude/pricing";
const row = (micros: number, unit: string, note: string) =>
  ({ micros, unit, source: P, note });

export const ANTHROPIC_USAGE_PRICES: UsageTable = {
  provider: "anthropic", currency: "USD", readAt: "2026-12-14",
  rows: {
    "claude-sonnet-5-5:in": row(2, "input token", "USD 2 per million"),
    "claude-sonnet-5-5:out": row(10, "output token", "USD 10 per million"),
    "claude-opus-5-5:in": row(4, "input token", "USD 4 per million"),
    "claude-opus-5-5:out": row(20, "output token", "USD 20 per million"),
    // LEDGER 4nc: Haiku sits on mechanical seats only.
    "claude-haiku-5-5:in": row(0.1, "input token", "USD 0.10 per million"),
    "claude-haiku-5-5:out": row(0.5, "output token",
      "USD 0.50 per million"),
  },
};
