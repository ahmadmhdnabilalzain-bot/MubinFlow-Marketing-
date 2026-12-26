// A document that promotes a product out of stock is held: it is neither
// made nor moved until the stock record says the product can be sold.
import { MARKETING_STOCK_HELD, marketingStockWhy } from "./brief-stock";
import type { StockHold } from "./brief-stock";
import type { MarketingBlocked, MarketingStep } from "./lifecycle-moves";

/** Each step, kept or held with its reason. */
export function marketingHoldStock(steps: readonly MarketingStep[],
  stock: readonly StockHold[]):
  { steps: MarketingStep[]; blocked: MarketingBlocked[] } {
  const out: MarketingStep[] = [];
  const blocked: MarketingBlocked[] = [];
  for (const s of steps) {
    if (stock.length > 0 && MARKETING_STOCK_HELD.includes(s.artifact)) {
      blocked.push({ artifact: s.artifact, version: s.version,
        ...(s.period === undefined ? {} : { period: s.period }),
        ...(s.key === undefined ? {} : { key: s.key }), fields: [],
        why: marketingStockWhy(stock) });
    } else {
      out.push(s);
    }
  }
  return { steps: out, blocked };
}
