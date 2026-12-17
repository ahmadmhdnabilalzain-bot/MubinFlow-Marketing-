import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MarketingCompetitorWatch,
} from "../src/marketing-art-competitor-watch";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("competitor-watch");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCompetitorWatch, withPath(good, p, v));

describe("competitor-watch", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCompetitorWatch.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing period", "body.period", undefined],
    ["a period that is words", "body.period", "April 2027"],
    ["a missing method section", "body.methodAndLimits", undefined],
    ["a post count that is words",
      "body.whatTheyPublished.0.posts", "fourteen"],
    ["a rating change that is words",
      "body.reputation.0.ratingChange", "down"],
    ["a share that is over 100",
      "body.search.shareOfSearch.0.thisMonth.value", 120],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });

  it("rejects two decisions, at the list", () => {
    const two = good.body.implications.decisions.slice(0, 2);
    expect(path("body.implications.decisions", two))
      .toBe("body.implications.decisions");
  });
  it("rejects six decisions, at the list", () => {
    const d = good.body.implications.decisions;
    expect(path("body.implications.decisions", [...d, d[0], d[1]]))
      .toBe("body.implications.decisions");
  });
  it("rejects a decision for an agent that does not exist", () => {
    expect(path("body.implications.decisions.0.for", "the-intern"))
      .toBe("body.implications.decisions.0.for");
  });
  it("rejects an over-reading list that is empty", () => {
    expect(path("body.implications.overReading", []))
      .toBe("body.implications.overReading");
  });
  it("rejects a longest run that is not in days", () => {
    expect(path("body.whatTheyAdvertised.ads.0.longestRun",
      { value: 41, unit: "weeks" }))
      .toBe("body.whatTheyAdvertised.ads.0.longestRun");
  });
  it("rejects a sign-off by anyone but the account manager", () => {
    expect(path("envelope.signOff.by", "marketing-analyst"))
      .toBe("envelope.signOff.by");
  });
});

describe("competitor-watch uses public sources only (4q)", () => {
  it.each(["contacted", "signed-in", "bought", "called", "mystery-shop"])(
    "rejects a page handled by being %s", (how) => {
      expect(path("body.methodAndLimits.pagesHandled.0.handled", how))
        .toBe("body.methodAndLimits.pagesHandled.0.handled");
    });
  it("rejects a method section that names no source", () => {
    expect(path("body.methodAndLimits.sourcesVisited", []))
      .toBe("body.methodAndLimits.sourcesVisited");
  });
  it("keeps the playbook's promise to contact no one", () => {
    const text = readFileSync(join(__dirname, "../../../skills/" +
      "marketing-strategist/playbooks/competitor-watch.md"), "utf8")
      .replace(/\s+/g, " ");
    expect(text).toMatch(/contact no one/i);
    expect(text).toMatch(/sign in to no rival's account/i);
  });
});
