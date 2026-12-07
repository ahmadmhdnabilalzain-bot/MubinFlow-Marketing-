import { describe, expect, it } from "vitest";
import {
  MarketingResearchDossier,
} from "../src/marketing-art-research-dossier";
import { MarketingWinPlan } from "../src/marketing-art-win-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("win-plan");
const at = (p: string, v: unknown) =>
  firstIssuePath(MarketingWinPlan, withPath(good, p, v));

describe("win-plan", () => {
  it("accepts the pack's example", () => {
    expect(MarketingWinPlan.safeParse(good).success).toBe(true);
  });
  it.each([
    ["a discipline left out", "body.better",
      (good as any).body.better.slice(1), "body.better"],
    ["a result promised", "body.better.0.what",
      "We guarantee 10,000 new followers", "body.better.0.what"],
    ["no basis", "body.better.0.basis", undefined, "body.better.0.basis"],
    ["a basis that is neither figure nor finding",
      "body.better.0.restsOn", "hunch", "body.better.0.restsOn"],
    ["no leader's figure", "body.strengths.0.figure", undefined,
      "body.strengths.0.figure"],
    ["no reading under a figure", "body.strengths.0.reading", undefined,
      "body.strengths.0.reading"],
    ["an observed point with nothing observed",
      "body.strengths.2.observed", undefined, "body.strengths.2.observed"],
    ["a basis that is neither", "body.strengths.0.basis", "hunch",
      "body.strengths.0.basis"],
    ["not built from the dossier", "envelope.builtFrom", [],
      "envelope.builtFrom"],
    ["a signature but not the managing director's",
      "envelope.signOff.by", "account-manager", "envelope.signOff.by"],
  ])("refuses %s", (_n, path, value, issue) => {
    expect(at(path, value)).toBe(issue);
  });
});

describe("the leaders table of the research dossier", () => {
  const dossier = loadFixture("research-dossier");
  const leaders = { field: "cafe, premium, Dubai", widened: "no",
    found: [], notRead: [], table: [{ name: "Leader A",
      reading: { platform: "instagram", handle: "leader.a",
        since: "2026-09-08", until: "2026-12-06" },
    followers: 18400, postsPerWeek: 3.4,
    byKind: [{ kind: "reel", perWeek: 1.9 }], engagementPercent: 2.1,
    best: [{ address: "https://www.instagram.com/reel/made-up-1/",
      what: "A same-day repair" }],
    siteOffers: { notKnown: "its site was not read" } }] };
  const at = (p: string, v: unknown) => firstIssuePath(
    MarketingResearchDossier, withPath(withPath(dossier,
      "body.competitors.leaders", leaders), p, v));
  it("accepts a leaders table, and one is optional", () => {
    expect(at("body.competitors.leaders.widened", "no")).toBe("");
    expect(MarketingResearchDossier.safeParse(dossier).success).toBe(true);
  });
  it("takes leaders found on the web where no source can read them",
    () => {
      const found = { field: "cafe, premium, Dubai", widened: "no",
        table: [], notRead: [{ platform: "instagram",
          line: "figures not read: no source connected" }],
        found: [{ name: "Leader B", foundBy: "web",
          siteShows: "A menu of single-origin coffees and a shop page" }] };
      const ok = (l: unknown) => firstIssuePath(MarketingResearchDossier,
        withPath(dossier, "body.competitors.leaders", l));
      expect(ok(found)).toBe("");
      expect(ok({ ...found, found: [] })).not.toBe("");
      expect(ok({ ...found, notRead: [{ platform: "instagram",
        line: "no figures" }] })).not.toBe("");
    });
  it.each([
    ["a handle with capitals",
      "body.competitors.leaders.table.0.reading.handle", "Leader.A"],
    ["a figure with no value",
      "body.competitors.leaders.table.0.followers", undefined],
    ["a kind outside the list",
      "body.competitors.leaders.table.0.byKind.0.kind", "reelz"],
    ["a piece with no address",
      "body.competitors.leaders.table.0.best.0.address", "not an address"],
  ])("refuses %s", (_n, path, value) => {
    expect(at(path, value)).not.toBe("");
  });
});
