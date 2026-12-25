// 4ji: a premium page records its review rounds and its grade. The
// website build holds the grade and the review loop to their rules.
import { describe, expect, it } from "vitest";
import { MarketingWebsiteBuild } from "../src/marketing-art-website-build";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-build");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteBuild, withPath(good, p, v));

const round = (n: number, verdict: "fix" | "accept") => ({
  round: n,
  films: [`films/r${n}-desktop.webm`, `films/r${n}-phone.webm`],
  referenceFilms: [`films/r${n}-reference.webm`],
  critique: "The hero scroll stutters and the type jumps at the fold.",
  critiqueBy: "quality-reviewer",
  verdict,
  fixes: "Moved the hero animation to the GPU thread.",
  date: "2026-12-04",
});
const premium = (rounds: unknown[]) => {
  const g = withPath(good, "body.grade.premium", true);
  return withPath(g, "body.reviewLoop", { rounds });
};
const three = [round(1, "fix"), round(2, "fix"), round(3, "accept")];
const issues = (v: unknown) => {
  const r = MarketingWebsiteBuild.safeParse(v);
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

describe("the pair", () => {
  const body = (good as { body: Record<string, unknown> }).body;
  const without = (...keys: string[]) => ({ ...(good as object),
    body: Object.fromEntries(Object.entries(body)
      .filter(([k]) => !keys.includes(k))) });
  it("files a build that states neither", () => {
    expect(issues(without("grade", "reviewLoop"))).toEqual([]);
  });
  it("refuses a grade with no review loop", () => {
    expect(issues(without("reviewLoop"))).toEqual(["body.reviewLoop"]);
  });
  it("refuses a review loop with no grade", () => {
    expect(issues(without("grade"))).toEqual(["body.grade"]);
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

describe("a build stored before the grade", () => {
  const without = (...keys: string[]) => {
    const v = structuredClone(good) as { body: Record<string, unknown> };
    for (const k of keys) delete v.body[k];
    return v;
  };
  it("still reads, so the stored record plays again", () => {
    expect(issues(without("grade", "reviewLoop"))).toEqual([]);
  });
  it("cannot call itself premium without a loop", () => {
    const v = withPath(without("reviewLoop"), "body.grade.premium", true);
    expect(issues(v)).toEqual(["body.reviewLoop"]);
  });
});
