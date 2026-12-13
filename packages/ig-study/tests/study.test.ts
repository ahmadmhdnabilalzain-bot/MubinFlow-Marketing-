import { existsSync, readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { studyAndReport } from "../src";
import { NOW, rig } from "./kit";

type Run = Awaited<ReturnType<typeof studyAndReport>>;
let run: Run;
beforeAll(async () => {
  const r = rig();
  run = await studyAndReport(r.seams, { handle: "rivala", role: "rival",
    workDir: r.work, now: NOW, limit: 40,
    topics: ["crib", "cot", "mattress"] });
}, 240000);

const piece = (id: string) =>
  run.account.pieces.find((p) => p.post.id === `rivala_${id}`)!;

describe("the fixture account", () => {
  it("reads all 40 posts in 4 pages", () => {
    expect(run.account.listing.posts).toHaveLength(40);
    expect(run.account.listing.pages).toBe(4);
  });
  it("gives PieceMeasures for every post", () => {
    expect(run.account.pieces).toHaveLength(40);
    for (const p of run.account.pieces) {
      expect(p.measures.width).toBeGreaterThan(0);
      expect(p.measures.sharpness).toBeGreaterThanOrEqual(0);
      expect(Object.keys(p.measures.judged)).toHaveLength(7);
    }
  });
  it("tells kinds apart and counts slides", () => {
    expect(piece("01").measures.kind).toBe("carousel");
    expect(piece("01").measures.shots).toBe(2);
    expect(piece("01").measures.durationS).toBeNull();
    expect(piece("02").measures.kind).toBe("picture");
    expect(piece("00").measures.durationS).toBeGreaterThan(3.5);
  });
});

describe("watching a video", () => {
  it("finds the cut at 2 s and describes each shot", () => {
    const m = piece("14");
    expect(m.measures.shots).toBe(2);
    expect(m.shots).toHaveLength(2);
    expect(m.shots[1]!.description).toBe("a shot 2");
    expect(m.measures.cutsPerMin).toBeCloseTo(15, 0);
  });
  it("sees the hook change at 1 s, and none in the static one", () => {
    expect(piece("11").measures.hookChangeBy2s).toBe(true);
    expect(piece("09").measures.hookChangeBy2s).toBe(false);
  });
  it("measures loudness only where there is sound", () => {
    expect(piece("00").measures.lufs).toBeLessThan(0);
    expect(piece("09").measures.lufs).toBeNull();
  });
  it("reads voice and music from the audio reader", () => {
    expect(piece("00").measures.voice).toBe("human");
    expect(piece("00").measures.music).toBe(true);
    expect(piece("09").measures.voice).toBe("none");
  });
  it("reads text, Arabic text and cut-off text", () => {
    expect(piece("00").measures.textOnScreen).toBe(true);
    expect(piece("03").measures.arabicText).toBe(true);
    expect(piece("05").faults).toContain("text cut off");
  });
  it("measures motion: the static clip is flat", () => {
    expect(piece("09").measures.motion).toBeLessThan(0.05);
    expect(piece("00").measures.motion).toBeGreaterThan(0.05);
  });
});

describe("the findings", () => {
  const f = () => run.account.findings;
  it("gives the rhythm", () => {
    expect(f().rhythm.posts).toBe(40);
    expect(f().rhythm.meanGapDays).toBeCloseTo(3, 5);
    expect(f().rhythm.last90Days).toBeGreaterThan(20);
  });
  it("flags a format used more than a third of the time", () => {
    expect(f().mix.picture.share).toBeGreaterThan(1 / 3);
    expect(f().overused).toContain("picture");
    expect(f().overused).not.toContain("reel");
  });
  it("finds the two near-duplicate videos and the repeated caption", () => {
    const frames = f().repeats.filter((r) => r.why === "frames");
    expect(frames.some((r) => r.a === "rivala_00"
      && r.b === "rivala_03")).toBe(true);
    expect(f().repeats.some((r) => r.why === "caption"
      && r.a === "rivala_12" && r.b === "rivala_13")).toBe(true);
  });
  it("finds the silent static video dull and not the busy ones", () => {
    expect(f().dull).toContain("rivala_09");
    expect(f().dull).not.toContain("rivala_00");
    expect(f().dull).not.toContain("rivala_11");
  });
  it("finds faults: blur and clipped audio", () => {
    const by = (id: string) => f().faults.find((x) => x.id === id)?.faults;
    expect(by("rivala_33")).toContain("blur");
    expect(by("rivala_29")).toContain("clipped audio");
  });
  it("finds gaps in topics and in kinds", () => {
    expect(f().gaps.topics).toContain("mattress");
    expect(f().gaps.kinds).toContain("motion");
    expect(f().gaps.other).toEqual([]);
  });
});

describe("the report", () => {
  it("writes markdown with a contact sheet per post", () => {
    expect(existsSync(run.report)).toBe(true);
    const md = readFileSync(run.report, "utf8");
    expect(md).toContain("# Instagram study: @rivala (rival)");
    expect(md).toContain("![stills](sheets/rivala_00.png)");
    expect(md).toContain("Flagged, used more than a third");
    const dir = run.report.replace("report.md", "sheets/rivala_00.png");
    expect(existsSync(dir)).toBe(true);
  });
});
