// The holds a timeline names, on the film's clock: what the frame-rate
// check is given so a planned end card is not read as a freeze.
import { describe, expect, it } from "vitest";
import { timelineHolds } from "../src/layout";
import { readTimeline } from "../src/timeline";

describe("the holds of a timeline", () => {
  it("are each held clip's own stretch, with its name", () => {
    const r = readTimeline({ canvas: { width: 1080, height: 1920, fps: 24 },
      sources: [{ id: "a", path: "a.mp4" }], tracks: [{ id: "v",
        kind: "video", items: [
          { id: "one", source: "a", in: 0, out: 4 },
          { id: "card", source: "a", in: 3, out: 3, hold: 2,
            effect: "end card" }] }] });
    if (!r.ok) throw new Error(JSON.stringify(r.refusals));
    expect(timelineHolds(r.timeline))
      .toEqual([{ from: 4, to: 6, name: "end card" }]);
  });
});

const withClip = (clip: object) => readTimeline({
  canvas: { width: 1080, height: 1920, fps: 24 },
  sources: [{ id: "a", path: "a.mp4" }], tracks: [{ id: "v", kind: "video",
    items: [{ id: "one", source: "a", in: 0, out: 4 },
      { id: "two", source: "a", ...clip }] }] });

describe("a still already inside a source file", () => {
  it("is a named hold on the film's clock, at the clip's speed", () => {
    const r = withClip({ in: 2, out: 10, speed: 200,
      stills: [{ name: "end card", from: 8, to: 10 }] });
    if (!r.ok) throw new Error(JSON.stringify(r.refusals));
    expect(timelineHolds(r.timeline))
      .toEqual([{ from: 7, to: 8, name: "end card" }]);
  });

  it("needs a name and a range inside the clip", () => {
    for (const still of [{ name: " ", from: 1, to: 2 },
      { name: "card", from: 3, to: 3 }, { name: "card", from: 1, to: 9 }]) {
      expect(withClip({ in: 0, out: 4, stills: [still] }).ok).toBe(false);
    }
  });

  it("is refused where the clip's clock is not one speed", () => {
    const still = [{ name: "card", from: 1, to: 2 }];
    expect(withClip({ in: 0, out: 4, reverse: true, stills: still }).ok)
      .toBe(false);
    expect(withClip({ in: 0, out: 0, hold: 2, effect: "end card",
      stills: still }).ok).toBe(false);
  });
});
