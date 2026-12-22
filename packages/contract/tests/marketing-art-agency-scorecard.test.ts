import { describe, expect, it } from "vitest";
import {
  MarketingAgencyScorecard,
} from "../src/marketing-art-agency-scorecard";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("agency-scorecard");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingAgencyScorecard, withPath(good, p, v));

describe("agency-scorecard", () => {
  it("accepts the pack's example", () => {
    const r = MarketingAgencyScorecard.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no sources", "body.cutOffAndSources.sources", undefined],
    ["a month that is words", "body.cutOffAndSources.month", "October"],
    ["a status outside g, a, r", "body.headline.0.status", "x"],
    ["a percent above 100", "body.accounts.largestShare.value",
      127],
    ["a forecast that is a number", "body.money.forecast.0.likely", 18000],
    ["an incident table with no rows", "body.incidents", []],
    ["a coverage that is words", "body.pipeline.coverage.value", "high"],
    ["a health outside g, a, r", "body.accounts.health.0.health", "blue"],
    ["an owner that is a role", "body.headline.0.owner", "MD"],
    ["a repeated metric", "body.headline.1.metric", "revenue"],
    ["a sign-off on a document without one", "envelope.signOff",
      { by: "managing-director", date: "2026-11-07" }],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["four top clients", "body.accounts.topFive",
      good.body.accounts.topFive.slice(0, 4)],
    ["two forecast months", "body.money.forecast",
      good.body.money.forecast.slice(0, 2)],
    ["seven headline rows", "body.headline", good.body.headline.slice(0, 7)],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});
