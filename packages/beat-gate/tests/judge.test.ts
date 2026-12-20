// The judge: recorded adapter, live adapter (off), and the gate's use
// of it: the measured score is a floor, the judge decides above it.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  FOCUS, gate, liveJudge, pairKey, recordedJudge, type Dimension,
  type Judge, type Pick,
} from "../src";
import { field, measures, ours, piece } from "./kit";
import { clip, fileNote } from "../../viewer-av/tests/kit";

const O = { deliver: { w: 1080, h: 1920 } };
const GOOD = { sharpness: 0.6 };
const DIMS = Object.keys(FOCUS) as Dimension[];

/** The recorded verdicts: ours (set by the bar piece) wins both
 * orders on every dimension unless `lose` names one. */
function table(barId: string, lose?: Dimension) {
  const t: Record<string, Pick> = {};
  const o = piece("ours", measures("reel", 9)).evidence;
  const b = piece(barId, measures("reel", 8)).evidence;
  for (const d of DIMS) {
    const win = d !== lose;
    t[pairKey(o, b, d)] = win ? "first" : "second";
    t[pairKey(b, o, d)] = win ? "second" : "first";
  }
  return t;
}

describe("the recorded judge", () => {
  it("passes when it prefers ours in both orders, and was asked blind",
    async () => {
      const j = recordedJudge(table("r2-a"));
      const r = await gate(ours("reel", 9, GOOD), field("reel"), j, O);
      expect(r.pass).toBe(true);
      expect(j.asked).toHaveLength(14);
      expect(j.asked.every((k) => !k.includes("client"))).toBe(true);
    });
  it("fails on the one dimension it prefers the bar piece", async () => {
    const j = recordedJudge(table("r2-a", "hook"));
    const r = await gate(ours("reel", 9, GOOD), field("reel"), j, O);
    expect(r.pass).toBe(false);
    expect(r.dimensions.filter((d) => !d.pass).map((d) => d.dimension))
      .toEqual(["hook"]);
  });
  it("fails when it prefers ours in one order only", async () => {
    const t = table("r2-a");
    for (const d of DIMS) t[pairKey(
      piece("r2-a", measures("reel", 8)).evidence,
      piece("ours", measures("reel", 9)).evidence, d)] = "tie";
    const r = await gate(ours("reel", 9, GOOD), field("reel"),
      recordedJudge(t), O);
    expect(r.dimensions.every((d) => d.wonFirst && !d.wonSecond))
      .toBe(true);
    expect(r.pass).toBe(false);
  });
  it("cannot pass when a recording is missing", async () => {
    const r = await gate(ours("reel", 9, GOOD), field("reel"),
      recordedJudge({}), O);
    expect(r.pass).toBe(false);
    expect(r.cannotPass).toContain("the judge failed: no recording");
  });
});

describe("the measured score is a floor", () => {
  it("does not ask the judge when the score is at or under the bar",
    async () => {
      const j = recordedJudge({});
      const r = await gate(ours("reel", 8, GOOD), field("reel"), j, O);
      expect(j.asked).toHaveLength(0);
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

describe("the live judge", () => {
  const seams = { ask: async (): Promise<never> => {
    throw new Error("a model was asked"); } };
  it("is off unless switched on, and then makes no call", async () => {
    const j = liveJudge({ on: false, seams });
    const r = await gate(ours("reel", 9, GOOD), field("reel"), j, O);
    expect(r.cannotPass).toContain("the live judge is off");
    expect(r.pass).toBe(false);
  });
  it("when on, asks the viewer, both orders, and maps A and B",
    async () => {
      const dir = mkdtempSync(path.join(tmpdir(), "lj-"));
      // a film reaches the model as its motion note, never as frames
      // (LEDGER 4ox): the film is filed with a valid note
      const film = clip();
      fileNote(film);
      const f = (n: string) => { const p = path.join(dir, n);
        if (n.endsWith(".mp4")) { writeFileSync(p, film); return p; }
        execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
          "testsrc=size=160x120:rate=10:duration=2", "-pix_fmt", "yuvj420p",
          "-frames:v", "1", p]);
        return p; };
      const ev = (n: string) => ({ files: [f(`${n}.mp4`)],
        stills: [f(`${n}.jpg`)] });
      const seen: string[] = [];
      const ask = async (r: { prompt: string }) => {
        seen.push(r.prompt);
        return { text: JSON.stringify(
          { winner: "A", reason: "better light" }), costUsd: 0.01,
        model: "claude-opus-5-5" };
      };
      const prices: Dimension[] = [];
      const j = liveJudge({ on: true, seams: { ask },
        onPrice: (_p, d) => prices.push(d) });
      const a = { measures: measures("reel", 9), evidence: ev("a") };
      const b = { measures: measures("reel", 8), evidence: ev("b") };
      expect(await j.compare(a, b, "hook")).toBe("first");
      expect(await j.compare(b, a, "hook")).toBe("first");
      expect(seen).toHaveLength(2);
      expect(seen[0]).toContain(FOCUS.hook.slice(0, 20));
      expect(prices).toEqual(["hook", "hook"]);
    });
});
