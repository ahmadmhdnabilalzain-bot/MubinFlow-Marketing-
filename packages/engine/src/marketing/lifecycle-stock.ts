// A document that promotes a product out of stock is held (LEDGER 4bp's
// stock record): the plan and the build do not go on with it.
import { MARKETING_STOCK_HELD, marketingStockWhy } from "./brief-stock";
import type { StockHold } from "./brief-stock";
import type { MarketingBlocked, MarketingStep } from "./lifecycle-moves";

const held = (s: MarketingStep, why: string): MarketingBlocked => ({
  artifact: s.artifact, version: s.version,
  ...(s.period === undefined ? {} : { period: s.period }),
  ...(s.key === undefined ? {} : { key: s.key }), fields: [], why });

/** Each step, kept or held with its reason. */
export function marketingHoldStock(steps: readonly MarketingStep[],
  stock: readonly StockHold[] = []):
  { steps: MarketingStep[]; blocked: MarketingBlocked[] } {
  const stopped = (s: MarketingStep) =>
    stock.length > 0 && MARKETING_STOCK_HELD.includes(s.artifact);
  return { steps: steps.filter((s) => !stopped(s)),
    blocked: steps.filter(stopped)
      .map((s) => held(s, marketingStockWhy(stock))) };
}
