import type {
  MarketingCapability,
  MarketingCostTable,
  MarketingDefaultMix,
  MarketingRate,
} from "@payroll/contract";

export const RATE: MarketingRate =
  { aedPerUsd: "3.6725", date: "2026-12-01", source: "test" };
export const TABLE: MarketingCostTable = {
  version: 1, updatedOn: "2026-12-01",
  rows: [
    { kind: "short-video", per: "second", defaultLength: 15,
      typicalCost: 120000,
      asOf: "2026-12-01", source: "t" },
    { kind: "image", per: "piece", defaultLength: 1,
      typicalCost: 40000,
      asOf: "2026-12-01", source: "t" },
    { kind: "long-video", per: "minute", defaultLength: 1,
      typicalCost: 9000000,
      asOf: "2026-12-01", source: "t" },
  ],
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
