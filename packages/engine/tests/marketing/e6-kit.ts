import type {
  MarketingCapability,
  MarketingCostTable,
  MarketingDefaultMix,
  MarketingRate,
} from "@payroll/contract";

export const RATE: MarketingRate =
  { aedPerUsd: "3.6725", date: "2026-12-01", source: "test" };
const parts = (generation: number) => ["generation", "finishing", "sound",
  "agents", "review"].map((part) => ({ part, micros: part === "generation"
  ? generation : 0, basis: part === "generation" ? "price-table" : "setting",
  asOf: "2026-12-01", source: "t" })) as MarketingCostTable["rows"][number][
  "parts"];
/** A cost row whose whole cost sits in its generation part. */
export const costRow = (kind: MarketingCostTable["rows"][number]["kind"],
  craft: MarketingCostTable["rows"][number]["craft"],
  per: MarketingCostTable["rows"][number]["per"], defaultLength: number,
  typicalCost: number): MarketingCostTable["rows"][number] =>
  ({ kind, craft, per, defaultLength, typicalCost, asOf: "2026-12-01",
    source: "t", parts: parts(typicalCost) });
/** The same row at another cost. */
export const withCost = (r: MarketingCostTable["rows"][number],
  typicalCost: number) => costRow(r.kind, r.craft, r.per, r.defaultLength,
  typicalCost);
export const TODAY = "2026-12-01";
/** The owner's price of one piece of each kind, in fils (4ml). A test
 * value: nothing is worked out from cost. */
export const OWNER = { "short-video": 1983, image: 44, "long-video": 9916,
  text: 10, carousel: 10 } as const;
export const TABLE: MarketingCostTable = {
  version: 1, updatedOn: "2026-12-01",
  rows: [costRow("short-video", "film-one-shot", "second", 15, 120000),
    costRow("image", "single-picture", "piece", 1, 40000),
    costRow("long-video", "film-multi-shot", "minute", 1, 9000000)],
};
export const MIX: MarketingDefaultMix = {
  version: 1, updatedOn: "2026-12-01",
  weights: [{ kind: "short-video", weight: 2 },
    { kind: "image", weight: 3 }, { kind: "long-video", weight: 1 }],
};
const cap = (kind: MarketingCapability["contentKind"],
  offered = true): MarketingCapability => ({
  platform: "instagram", contentKind: kind, offered,
  ...(offered ? { source: { page: "https://example.com/p",
    date: "2026-12-01" } } : {}),
  limits: [], holderConfirmsEachPost: false, consentsToAsk: [],
});
export const CAPS = [cap("short-video"), cap("image"),
  cap("long-video", false)];
