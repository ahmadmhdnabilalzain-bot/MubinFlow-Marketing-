// A sound tied to a clip follows the clip by itself; its end time, if
// it has one, is still a time of the old film and must be re-timed.
import { describe, expect, it } from "vitest";
import { moveSounds } from "../src/retime-sound";
import type { RetimeChange } from "../src/retime-types";

const win = { line: "l2", start: 120, end: 300, oldStart: 90,
  oldLength: 90 };
const run = (at: unknown) => {
  const c = { soundEvents: [{ event: "bed", at, to: 6, line: "l2" }] };
  const report: RetimeChange[] = [];
  expect(moveSounds(c, [win], 30, 390, report)).toEqual([]);
  return c.soundEvents[0]!;
};

describe("re-timing a clip-tied sound", () => {
  it("leaves the tie and moves the end as for a timed sound", () => {
    const tied = run({ clip: "s2" });
    expect(tied.at).toEqual({ clip: "s2" });
    expect(tied.to).toBe(run(3).to);
    expect(tied.to).toBeCloseTo(10, 5);
  });
});
