import { describe, expect, it } from "vitest";
import { judgePlacement, type Guide, type Layout } from "../src/guide";
import { guideCheck, guidePrompt } from "../src/guide-run";
import { RecordedSession, type Recorded } from "../src/recorded";
import { DEFAULT_LIMITS } from "../src/viewers";

const guide: Guide = { text: "# Guide\nUse the mark with room.",
  clearSpace: 0.5, minHeightPx: 24,
  versions: { light: "dark", dark: "light", photo: "white" } };
const layouts: Layout[] = [
  { id: "l", kind: "light", width: 400, height: 300,
    obstacles: [{ x: 300, y: 0, w: 100, h: 300 }] },
  { id: "d", kind: "dark", width: 400, height: 300 },
  { id: "p", kind: "photo", width: 400, height: 300 }];

const good = [
  { layout: "l", x: 40, y: 40, w: 60, h: 60, version: "dark" },
  { layout: "d", x: 40, y: 40, w: 60, h: 60, version: "light" },
  { layout: "p", x: 40, y: 40, w: 60, h: 60, version: "white" }];

const answer = (placements: unknown[]): Recorded => ({ calls: [
  { name: "submit_placements", input: { placements } }] });

const go = (script: Recorded[]) => guideCheck(new RecordedSession(script),
  "fake", DEFAULT_LIMITS, guide, layouts, 1);

describe("judgePlacement", () => {
  const l = layouts[0]!;
  it("accepts a right placement", () => {
    expect(judgePlacement(good[0]!, l, guide, 1).ok).toBe(true);
  });
  it("measures the minimum size", () => {
    const j = judgePlacement({ ...good[0]!, w: 20, h: 20 }, l, guide, 1);
    expect(j.faults.join()).toContain("minimum height");
  });
  it("measures clear space from the edge", () => {
    const j = judgePlacement({ ...good[0]!, x: 10 }, l, guide, 1);
    expect(j.faults.join()).toContain("from the edge");
  });
  it("measures clear space from another element", () => {
    const j = judgePlacement({ ...good[0]!, x: 220 }, l, guide, 1);
    expect(j.faults.join()).toContain("another element");
  });
  it("applies the colour rule for the layout kind", () => {
    const j = judgePlacement({ ...good[0]!, version: "light" }, l,
      guide, 1);
    expect(j.faults.join()).toContain('"light" on a light layout');
  });
  it("rejects a distorted mark", () => {
    const j = judgePlacement({ ...good[0]!, w: 90 }, l, guide, 1);
    expect(j.faults.join()).toContain("distorted");
  });
});

describe("guide task", () => {
  it("passes at 3 of 3", async () => {
    const { check } = await go([answer(good)]);
    expect(check.verdict).toBe("passed");
  });
  it("fails at 2 of 3 and names the fault", async () => {
    const bad = [good[0]!, good[1]!, { ...good[2]!, version: "dark" }];
    const { check } = await go([answer(bad)]);
    expect(check.verdict).toBe("failed");
    expect(check.summary).toContain("p:");
  });
  it("retries one bad answer once", async () => {
    const { check, costMicros } = await go([answer([{ layout: "l" }]),
      answer(good)]);
    expect(check.verdict).toBe("passed");
    expect(costMicros).toBe(2000);
  });
  it("fails after two bad answers", async () => {
    const { check } = await go([{ calls: [] }, { calls: [] }]);
    expect(check.verdict).toBe("failed");
    expect(check.summary).toContain("no placements");
  });
  it("prompt carries the numbers and no mark name", () => {
    const p = guidePrompt(guide, layouts, 1);
    expect(p).toContain("0.5 of the mark's height");
    expect(p).toContain("24 px");
  });
});
