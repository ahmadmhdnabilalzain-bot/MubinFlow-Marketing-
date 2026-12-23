// The made-up search plan and limit the Google Ads writer tests share.
import type { Plan } from "../src";

export const ad = { headlines: ["Fast Visas", "Dubai Experts", "Book Today"],
  descriptions: ["Visa help for UAE residents.", "Clear fees, no "
    + "surprises."], finalUrl: "https://example.test/visa" };
export const plan = (over: Partial<Plan> = {}): Plan => ({
  customer: "1234567890",
  currency: "AED", campaign: { name: "Visa search", dailyBudget: 120,
    bidding: "MAXIMIZE_CONVERSIONS", locations: ["2784"],
    languages: ["1000", "1019"] },
  adGroups: [{ name: "Visa", keywords: [{ text: "visa agent dubai",
    match: "PHRASE" }], ads: [ad] }],
  negatives: [{ text: "free", match: "PHRASE" }],
  sitelinks: [{ text: "Prices", finalUrl: "https://example.test/p" }],
  callouts: ["Fixed fees"], ...over });
export const LIMIT = { dailyBudget: 150, currency: "AED" };
