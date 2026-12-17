// Live scenario, U08: quote a social, a search and a website order
// through the engine's real quote path; check each total against the
// table and the margin flag at half the price. Run: node --import tsx.
import {
  marketingCheckFixedLine, marketingMarginFlag, marketingProposalPrice,
  marketingTalentPriceFils, MARKETING_FIXED_PRICES, type MarketingFixedItem,
} from "../../../packages/engine/src/marketing";
import { readFileSync } from "node:fs";

const table = JSON.parse(readFileSync("org/prices.json", "utf8"));
const rate = { aedPerUsd: "3.6725" } as never;
// Costs in AED, Fable worst case, from skills/costing-analyst/frameworks.
const orders: [MarketingFixedItem, number][] = [
  ["social-package-2", 4255], ["seo-geo", 554], ["website", 518],
];
for (const [item, costAed] of orders) {
  const quoted = table.items.find((i: { id: string }) => i.id === item).price;
  const okFixed = marketingCheckFixedLine(item, quoted * 100);
  // 4ml: no price is cost times a number; any such amount is refused
  const wrong5 = marketingCheckFixedLine(item, costAed * 5 * 100);
  const wrong20 = marketingCheckFixedLine(item, costAed * 20 * 100);
  const flag = marketingMarginFlag(item, costAed * 100);
  const half = marketingMarginFlag(item, (quoted / 2 + 1) * 100);
  console.log(JSON.stringify({ item, quoted, table: MARKETING_FIXED_PRICES[item],
    accepted: okFixed, costX5: wrong5, costX20: wrong20, flag, costJustOverHalf: half }));
}
const t = marketingTalentPriceFils(100_000);
console.log("talent AED 1,000 ->", (t ?? 0) / 100, "AED client price");
console.log(JSON.stringify(marketingProposalPrice({ rate, items: [],
  talent: [{ label: "ugc creator", payoutFils: 100_000 }] })));
console.log(JSON.stringify(marketingCheckFixedLine("whatsapp-marketing", 1)));
