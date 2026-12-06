import { describe, expect, it } from "vitest";
import { MarketingSeoAudit } from "../src/marketing-art-seo-audit";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("seo-audit");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingSeoAudit, withPath(good, p, v));

describe("seo-audit", () => {
  it("accepts the pack's example", () => {
    const r = MarketingSeoAudit.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing platform", "body.scopeAndContext.platform", undefined,
      "body.scopeAndContext.platform"],
    ["a rendering mode not listed",
      "body.appendix.crawlRenderingMode", "js",
      "body.appendix.crawlRenderingMode"],
    ["a crawl depth that is text", "body.appendix.crawlLimits.depth",
      "ten", "body.appendix.crawlLimits.depth"],
    ["a confidence not listed",
      "body.findings.effectAndConfidence.0.confidence", "certain",
      "body.findings.effectAndConfidence.0.confidence"],
    ["evidence with one URL too few",
      "body.findings.evidence.0.sampleUrls", ["/a/"],
      "body.findings.evidence.0.sampleUrls"],
    ["a missing biggest constraint", "body.verdict.biggestConstraint",
      undefined, "body.verdict.biggestConstraint"],
    ["a rating that is not a colour", "body.verdict.indexing.rating",
      "yellow", "body.verdict.indexing.rating"],
    ["clicks that are text", "body.baseline.0.last3Months", "6,400",
      "body.baseline.0.last3Months"],
    ["a finding id without its number", "body.findings.findings.0.id",
      "F1", "body.findings.findings.0.id"],
    ["an owner that is not an agent", "body.findings.fixes.0.owner",
      "Khalid", "body.findings.fixes.0.owner"],
    ["a range that ends before it starts",
      "body.scopeAndContext.dataUsed.0.to", "2025-01-01",
      "body.scopeAndContext.dataUsed.0.to"],
    ["a fix without its finding", "body.findings.fixes.3.id", "F-09",
      "body.findings.fixes"],
    ["a baseline without its five rows", "body.baseline.4.measure",
      "impressions", "body.baseline"],
    ["a non-brand share that is a count",
      "body.baseline.2.last3Months", { value: 33, unit: "count" },
      "body.baseline.2.last3Months.unit"],
  ])("rejects %s, at its path", (_n, p, value, want) => {
    expect(path(p, value)).toBe(want);
  });
  it("rejects eleven quick wins", () => {
    const rows = Array.from({ length: 11 }, () => good.body.quickWins[0]);
    expect(path("body.quickWins", rows)).toBe("body.quickWins");
  });
});
