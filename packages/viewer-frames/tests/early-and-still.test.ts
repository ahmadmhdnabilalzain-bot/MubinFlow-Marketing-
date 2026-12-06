import { describe, expect, it } from "vitest";
import { MarketingViewerReport } from "@payroll/contract";
import { marketingMemoryFiles } from "@payroll/marketing/marketing";
import { createFrameViewer, sampleTimes } from "../src";
import { earlyFrames, isStill } from "../src/frames";
import { STILL_SEEN } from "../src/questions";
import { clip, clock, good, scripted, still } from "./kit";

describe("the first two seconds are always sampled", () => {
  it("takes 0, 1 and 2 seconds, the last, and the spread", () => {
    const t = sampleTimes(10_000, 8);
    expect(t).toEqual(expect.arrayContaining([0, 1000, 2000, 9880]));
    expect(t.length).toBe(8);
    expect(t).toEqual([...t].sort((a, b) => a - b));
  });
  it("keeps them whatever bound is asked for, up to sixteen", () => {
    for (const max of [1, 2, 3, 99]) {
      expect(sampleTimes(30_000, max)).toEqual(
        expect.arrayContaining([0, 1000, 2000]));
    }
    expect(sampleTimes(30_000, 99).length).toBe(16);
  });
  it("takes only what the film is long enough for", () => {
    expect(sampleTimes(1500, 8)).toEqual(expect.arrayContaining([0, 1000]));
    expect(sampleTimes(1500, 8)).not.toContain(2000);
    expect(sampleTimes(1000, 8)[0]).toBe(0);
    expect(sampleTimes(50, 8).length).toBeGreaterThanOrEqual(2);
  });
  it("counts the frames of the first two seconds from one", () => {
    const cuts = sampleTimes(10_000, 8).map((atMs) => ({ atMs })) as never;
    const early = earlyFrames(cuts);
    expect(early.slice(0, 3)).toEqual([1, 2, 3]);
    expect(early.every((n) => (cuts as { atMs: number }[])[n - 1]!.atMs
      <= 2150)).toBe(true);
  });
});

async function film(secs: number) {
  const files = marketingMemoryFiles(clock);
  const put = await files.put("demo-cafe", { purpose: "media",
    bytes: clip(secs), extension: "mp4" });
  if (!put.ok) throw new Error(put.message);
  const session = scripted(async (r) => (await r.dispatch("show_frames",
    {})).images.length);
  const v = createFrameViewer({ files, session, model: "m", clock });
  await v.watch("demo-cafe", put.ref);
  return session;
}

describe("the question on the first two seconds says which frames", () => {
  it("names the frames of the first two seconds in the first message",
    async () => {
      const s = await film(4);
      const first = s.seen[0]!.first;
      expect(first).toMatch(/Frames 1, 2, 3[0-9, ]* are of the first two/);
      expect(first).toContain("about-after-two-seconds");
      expect(s.shown[0]).toBeGreaterThanOrEqual(4);
    });
});

describe("a still picture", () => {
  async function look(answers?: unknown) {
    const files = marketingMemoryFiles(clock);
    const put = await files.put("demo-cafe", { purpose: "media",
      bytes: still(), extension: "jpg" });
    if (!put.ok) throw new Error(put.message);
    const session = scripted(async (r) => {
      const shown = await r.dispatch("show_frames", {});
      if (answers !== undefined) await r.dispatch("submit_report", answers);
      return shown.images.length;
    });
    const v = createFrameViewer({ files, session, model: "m", clock });
    return { out: await v.watch("demo-cafe", put.ref), session };
  }
  it("is one frame, and is known by its bytes", () => {
    expect(isStill(still())).toBe(true);
    expect(isStill(clip())).toBe(false);
  });
  it("is asked what applies to a still, the three of attention too",
    async () => {
      const { session } = await look({ answers: [] });
      expect(session.shown[0]).toBe(1);
      const r = session.seen[0]!;
      expect(r.first).toContain("The picture is ready");
      for (const q of STILL_SEEN) expect(r.first).toContain(q.id);
      expect(r.first).not.toContain("- motion:");
      expect(r.first).not.toContain("first two seconds: about");
      expect(r.system).toContain("one still picture");
      const schema = JSON.stringify(r.tools[1]!.inputSchema);
      expect(schema).not.toContain("\"motion\"");
    });
  it("answers motion and sound as not applicable, never as passed",
    async () => {
      const a = STILL_SEEN.map((q) => good(q.id, { toFrame: 1 }));
      const { out } = await look({ answers: a });
      if (!out.ok) throw new Error("refused");
      expect(MarketingViewerReport.safeParse(out.report).success).toBe(true);
      const by = (q: string) => out.report.answers
        .find((x) => x.question === q)!;
      for (const q of ["motion", "lips-and-sound", "names-and-prices-said",
        "voice-tone", "music-mood-and-tempo"]) {
        expect(by(q).result).toBe("not-applicable");
      }
      for (const q of ["about-after-two-seconds",
        "first-frame-stops-a-scroll", "one-thing-remembered"]) {
        expect(by(q).result).toBe("answered");
      }
    });
  it("marks every attention question not answered with no report",
    async () => {
      const { out } = await look(undefined);
      if (!out.ok) throw new Error("refused");
      expect(out.report.answers.find((x) => x.question
        === "first-frame-stops-a-scroll")!.result).toBe("not-answered");
      expect(out.report.answers.find((x) => x.question === "motion")!
        .result).toBe("not-applicable");
    });
});
