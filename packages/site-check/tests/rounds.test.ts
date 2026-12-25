// 4ji: a premium page records its review rounds and its grade, and a
// premium grade with fewer than three rounds is refused. The films of
// a round keep the first and the last scroll frame.
import { describe, expect, it } from "vitest";
import { MarketingLandingPageBuild } from "@payroll/contract";
import { collector } from "../src/frames";
import {
  loadFixture, withPath,
} from "../../contract/tests/marketing-fixture";

const good = loadFixture("landing-page-build");
const round = (n: number, verdict: "fix" | "accept") => ({
  round: n, verdict,
  films: [`films/r${n}-desktop.webm`, `films/r${n}-phone.webm`],
  referenceFilms: [`films/r${n}-reference.webm`],
  critique: "The hero scroll stutters at the fold.",
  critiqueBy: "quality-reviewer",
  fixes: "Moved the hero animation to the compositor thread.",
  date: "2026-12-04",
});
const premium = (rounds: unknown[]) => withPath(
  withPath(good, "body.grade.premium", true),
  "body.reviewLoop", { rounds });
const ok = (v: unknown) => MarketingLandingPageBuild.safeParse(v).success;

describe("4ji: rounds and grade are recorded", () => {
  it("accepts a premium record with three rounds", () => {
    expect(ok(premium([round(1, "fix"), round(2, "fix"),
      round(3, "accept")]))).toBe(true);
  });
  it("refuses a premium grade with two rounds", () => {
    expect(ok(premium([round(1, "fix"), round(2, "accept")])))
      .toBe(false);
  });
  it("refuses a premium grade with no review loop", () => {
    const v = withPath(withPath(good, "body.grade.premium", true),
      "body.reviewLoop", { notApplicable: "not needed" });
    expect(ok(v)).toBe(false);
  });
  it("refuses a record with no grade", () => {
    expect(ok(withPath(good, "body.grade", undefined))).toBe(false);
  });
  it("refuses agency-scale without an authored 3D file", () => {
    const g = { level: "agency-scale", premium: false, authored3d: [] };
    expect(ok(withPath(good, "body.grade", g))).toBe(false);
  });
});

describe("4ji: the films of a round", () => {
  it("keep the first and the last frame of the scroll", () => {
    const c = collector([390, 1440], 3);
    for (const w of [390, 1440]) {
      for (let y = 0; y < 9; y++) c.onShot(Buffer.alloc(8), w, y * 100);
    }
    const tops = c.take().frames.filter((f) => f.width === 1440)
      .map((f) => f.fromTop);
    expect(tops[0]).toBe(0);
    expect(tops[tops.length - 1]).toBe(800);
  });
});
