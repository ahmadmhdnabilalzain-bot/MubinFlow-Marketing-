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
