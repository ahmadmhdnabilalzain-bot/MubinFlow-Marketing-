import { describe, expect, it } from "vitest";
import { MarketingLandingPageBuild }
  from "../src/marketing-art-landing-page-build";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("landing-page-build");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingLandingPageBuild, withPath(good, p, v));

describe("landing-page-build", () => {
  it("accepts the pack's example", () => {
    const r = MarketingLandingPageBuild.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing platform", "body.stackAndReason.platform", undefined],
    ["a budget that is text", "body.performance.budget.html", "30 KB"],
    ["a lab LCP in the wrong shape", "body.performance.lab.lcp", 2.1],
    ["upkeep that is not Money", "body.stackAndReason.yearlyUpkeep", 0],
    ["a restore point that is words",
      "body.restorePointAndRollback.restorePointTime", "last night"],
    ["a page direction that is not listed", "body.summary.pages.0.dir",
      "up"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a client approval dated before the document", () => {
    expect(path("envelope.clientApproval.date", "2026-12-03"))
      .toBe("envelope.clientApproval.date");
  });

});

const round = (n: number, verdict: "fix" | "accept") => ({
  round: n,
  films: [`films/r${n}-desktop.webm`, `films/r${n}-phone.webm`],
  referenceFilms: [`films/r${n}-reference.webm`],
  critique: "The hero scroll stutters and the type jumps at the fold.",
  critiqueBy: "quality-reviewer",
  verdict,
  fixes: "Moved the hero animation to the compositor thread.",
  date: "2026-12-04",
});
const premium = (rounds: unknown[]) => {
  const g = withPath(good, "body.grade.premium", true);
  return withPath(g, "body.reviewLoop", { rounds });
};
const three = [round(1, "fix"), round(2, "fix"), round(3, "accept")];
const issues = (v: unknown) => {
  const r = MarketingLandingPageBuild.safeParse(v);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
};

describe("grade", () => {
  it("accepts a premium record with three rounds", () => {
    expect(issues(premium(three))).toEqual([]);
  });
  it("accepts agency-scale with an authored .glb", () => {
    const g = withPath(good, "body.grade", { level: "agency-scale",
      premium: false,
      authored3d: [{ ref: "art/hero.glb", what: "authored hero model" }] });
    expect(issues(g)).toEqual([]);
  });
  it("refuses agency-scale with no authored 3D", () => {
    const g = withPath(good, "body.grade.level", "agency-scale");
    expect(issues(g)).toEqual(["body.grade.authored3d"]);
  });
  it("refuses agency-scale whose 3D file is not a model", () => {
    const g = withPath(good, "body.grade", { level: "agency-scale",
      premium: false, authored3d: [{ ref: "art/hero.png", what: "x" }] });
    expect(issues(g)).toEqual(["body.grade.authored3d"]);
  });
  it("refuses a grade that is not listed", () => {
    expect(path("body.grade.level", "legendary")).toBe("body.grade.level");
  });
});

describe("review loop", () => {
  it("refuses premium with the loop skipped", () => {
    const v = withPath(good, "body.grade.premium", true);
    expect(issues(v)).toEqual(["body.reviewLoop"]);
  });
  it("refuses premium with two rounds", () => {
    expect(issues(premium([round(1, "fix"), round(2, "accept")])))
      .toEqual(["body.reviewLoop.rounds"]);
  });
  it("refuses rounds out of number", () => {
    const v = premium([round(1, "fix"), round(3, "fix"), round(3, "accept")]);
    expect(issues(v)).toEqual(["body.reviewLoop.rounds.1.round"]);
  });
  it("refuses a last round that is not accept", () => {
    const v = premium([round(1, "fix"), round(2, "fix"), round(3, "fix")]);
    expect(issues(v)).toEqual(["body.reviewLoop.rounds.2.verdict"]);
  });
  it("refuses an early round that accepts", () => {
    const v = premium([round(1, "accept"), round(2, "fix"),
      round(3, "accept")]);
    expect(issues(v)).toEqual(["body.reviewLoop.rounds.0.verdict"]);
  });
  it("refuses a round with one film", () => {
    const rs = structuredClone(three);
    rs[0]!.films = ["films/r1-desktop.webm"];
    expect(issues(premium(rs))).toContain("body.reviewLoop.rounds.0.films");
  });
  it("refuses a round with no reference film", () => {
    const rs = structuredClone(three);
    rs[1]!.referenceFilms = [];
    expect(issues(premium(rs)))
      .toContain("body.reviewLoop.rounds.1.referenceFilms");
  });
  it("refuses a critique by anyone but the quality-reviewer", () => {
    const rs = structuredClone(three);
    rs[0]!.critiqueBy = "web-developer";
    expect(issues(premium(rs)).length).toBeGreaterThan(0);
  });
});
