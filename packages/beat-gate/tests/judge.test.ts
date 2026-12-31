// The judge: recorded adapter, live adapter (off), and the gate's use
// of it: the measured score is a floor, the judge decides above it.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  gate, type Dimension,
  type Judge, type Pick,
} from "../src";
import { field, measures, ours, piece } from "./kit";
import { clip, fileNote } from "../../viewer-av/tests/kit";

const O = { deliver: { w: 1080, h: 1920 } };
const GOOD = { sharpness: 0.6 };

/** The recorded verdicts: ours (set by the bar piece) wins both
 * orders on every dimension unless `lose` names one. */


describe("the measured score is a floor", () => {
  it("does not ask the judge when the score is at or under the bar",
    async () => {
      let asked = 0;
      const spy: Judge = { compare: async () => {
        asked += 1;
        return "first";
      } };
      const r = await gate(ours("reel", 8, GOOD), field("reel"), spy, O);
      expect(asked).toBe(0);
      expect(r.cannotPass).toBeNull();
      expect(r.dimensions.every((d) => !d.judged && !d.pass)).toBe(true);
      expect(r.dimensions[0]?.fix).toContain("raise the score");
    });
  it("cannot be lifted by a judge that likes the piece", async () => {
    const always: Judge = { compare: async () => "first" };
    const r = await gate(ours("reel", 7, GOOD), field("reel"), always, O);
    expect(r.pass).toBe(false);
  });
  it("still lets the judge refuse a piece above the floor", async () => {
    const never: Judge = { compare: async () => "tie" };
    const r = await gate(ours("reel", 9, GOOD), field("reel"), never, O);
    expect(r.dimensions.every((d) => d.judged && !d.pass)).toBe(true);
  });
});

