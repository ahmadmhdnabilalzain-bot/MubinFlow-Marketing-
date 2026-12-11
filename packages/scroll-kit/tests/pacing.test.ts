import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { beatAt, buildTimeline, frameAt, lintTimeline, simpleTimeline,
  type Beat } from "../src";

const req = createRequire(import.meta.url);
const scrub = req("../src/runtime/scrub.cjs");

const beats: Beat[] = [
  { id: "open", distance: 1, from: 0, to: 0, copy: "Fresh daily" },
  { id: "move", distance: 3, from: 0, to: 59 },
  { id: "read", distance: 1, from: 59, to: 59, copy: "Order today" },
  { id: "back", distance: 1, from: 59, to: 30 },
];
const tl = () => {
  const r = buildTimeline(beats, 60);
  if (!r.ok) throw new Error(r.message);
  return r.value;
};

describe("the timeline", () => {
  it("sums the distance and sets the section height", () => {
    const t = tl();
    expect(t.total).toBe(6);
    expect(t.sectionVh).toBe(700);
    expect(t.stops.map((s) => s.start)).toEqual([0, 1, 4, 5]);
  });
  it("maps progress to frames, with holds and reverse", () => {
    const t = tl();
    expect(frameAt(t, 0)).toBe(0);
    expect(frameAt(t, 0.1)).toBe(0);
    expect(frameAt(t, 2.5 / 6)).toBe(30);
    expect(frameAt(t, 4.5 / 6)).toBe(59);
    expect(frameAt(t, 1)).toBe(30);
    expect(frameAt(t, 5.5 / 6)).toBe(45);
    expect(frameAt(t, -3)).toBe(0);
    expect(frameAt(t, 9)).toBe(30);
  });
  it("names the beat at a progress", () => {
    const t = tl();
    expect(beatAt(t, 0)).toBe("open");
    expect(beatAt(t, 4.5 / 6)).toBe("read");
    expect(beatAt(t, 1)).toBe("back");
  });
  it("refuses a frame past the end, a repeat, a bad distance", () => {
    expect(buildTimeline([{ id: "a", distance: 1, from: 0, to: 60 }], 60))
      .toMatchObject({ ok: false });
    expect(buildTimeline([beats[0]!, beats[0]!], 60)).toMatchObject(
      { ok: false });
    expect(buildTimeline([{ id: "a", distance: 0, from: 0, to: 1 }], 60))
      .toMatchObject({ ok: false });
    expect(buildTimeline([], 60)).toMatchObject({ ok: false });
    expect(buildTimeline(beats, 1)).toMatchObject({ ok: false });
  });
  it("makes a simple timeline from one film", () => {
    const r = simpleTimeline(100, { copy: ["Start", "End"] });
    if (!r.ok) throw new Error(r.message);
    expect(r.value.sectionVh).toBe(600);
    expect(frameAt(r.value, 0.5)).toBe(50);
    expect(lintTimeline(r.value)).toEqual([]);
  });
});

describe("the lint", () => {
  it("names a short hold, a fast beat, a jump and a section too tall", () => {
    const r = buildTimeline([
      { id: "a", distance: 0.2, from: 5, to: 5, copy: "Read me" },
      { id: "b", distance: 0.5, from: 5, to: 200 },
      { id: "c", distance: 8, from: 20, to: 21 },
    ], 300);
    if (!r.ok) throw new Error(r.message);
    const codes = lintTimeline(r.value).map((i) => `${i.code}:${i.beat}`);
    expect(codes).toEqual(["hold-short:a", "too-fast:b", "jump:b",
      "section-height:-"]);
  });
});

describe("the page script", () => {
  it("draws the same frame as the typed code, at every step", () => {
    const t = tl();
    for (let i = 0; i <= 200; i++) {
      const p = i / 200;
      expect(scrub.frameAt(t.stops, t.total, p)).toBe(frameAt(t, p));
      expect(scrub.beatAt({ stops: t.stops, total: t.total }, p))
        .toBe(beatAt(t, p));
    }
  });
  it("picks the set that matches, else the last", () => {
    const sets = [{ media: "(max-aspect-ratio: 1/1)", id: "p" },
      { id: "w" }];
    expect(scrub.pickSet(sets, () => true).id).toBe("p");
    expect(scrub.pickSet(sets, () => false).id).toBe("w");
  });
  it("leaves the still page alone when motion is reduced", () => {
    const added: string[] = [];
    const sec = { classList: { add: (c: string) => added.push(c) },
      querySelector: () => ({}) };
    const r = scrub.start({ matchMedia: () => ({ matches: true }) },
      { querySelector: () => sec },
      { sets: [{ base: "f/", count: 2, names: [], stops: [], total: 1 }] });
    expect(r.mode).toBe("still");
    expect(added).toEqual(["sk-still"]);
  });
});
