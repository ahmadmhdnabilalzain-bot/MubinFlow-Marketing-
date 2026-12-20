import { mkdtempSync, rmSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { buildGraph, planSequence, renderSequence, renderStill,
  SequenceRefused } from "../src/index";
import type { SequenceSpec } from "../src/index";
import { colourAt, fake, probe } from "./helpers";

const dir = mkdtempSync(path.join(os.tmpdir(), "seq-test-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const out = (n: string) => path.join(dir, n);

const spec = (o: Partial<SequenceSpec> = {}): SequenceSpec => ({
  shots: [{ look: "look-0", seconds: 2 },
    { look: "look-1", seconds: 2, into: { kind: "fade", seconds: 0.5 },
      tracks: [{ param: "lift", from: 0, to: 1 }] },
    { look: "look-2", seconds: 2, into: { kind: "slideleft", seconds: 0.5 } }],
  width: 320, fps: 12, format: "mp4", ...o });

describe("the filter graph", () => {
  it("chains one xfade per overlapped join with frame-exact offsets", () => {
    const g = buildGraph(planSequence(spec()));
    expect(g).toContain("xfade=transition=fade:duration=0.500000:" +
      "offset=1.500000");
    expect(g).toContain("xfade=transition=slideleft:duration=0.500000:" +
      "offset=3.000000");
    expect(g.match(/xfade/g)!.length).toBe(2);
  });
  it("joins a cut with concat, not xfade", () => {
    const s = spec();
    s.shots[1]!.into = { kind: "cut", seconds: 0 };
    const g = buildGraph(planSequence(s));
    expect(g).toContain("concat=n=2");
    expect(g.match(/xfade/g)!.length).toBe(1);
  });
});

describe("a sequence becomes a file", () => {
  it("3 shots with two overlaps: frame count and size match the plan",
    async () => {
      const s = spec(), p = planSequence(s);
      const r = await renderSequence(s, out("a.mp4"), fake);
      const f = probe(out("a.mp4"));
      expect(r.frames).toBe(p.totalFrames);
      expect(f.frames).toBe(p.totalFrames);
      expect([f.w, f.h, f.codec]).toEqual([320, 180, "h264"]);
      expect(f.seconds).toBeCloseTo(p.seconds, 1);
    }, 60_000);

  it("writes WebM (VP9)", async () => {
    const s = spec({ format: "webm" });
    await renderSequence(s, out("a.webm"), fake);
    const f = probe(out("a.webm"));
    expect(f.codec).toBe("vp9");
    expect(f.frames).toBe(planSequence(s).totalFrames);
  }, 60_000);

  it("writes a 120 fps file", async () => {
    const s = spec({ fps: 120, width: 320, shots: [
      { look: "look-0", seconds: 1 },
      { look: "look-1", seconds: 1, into: { kind: "fade", seconds: 0.25 } }] });
    await renderSequence(s, out("hi.mp4"), fake);
    const f = probe(out("hi.mp4"));
    expect(f.fps).toBe(120);
    expect(f.frames).toBe(planSequence(s).totalFrames);
  }, 120_000);

  it("a single shot needs no join", async () => {
    const s = spec({ shots: [{ look: "look-0", seconds: 1 }] });
    await renderSequence(s, out("one.mp4"), fake);
    expect(probe(out("one.mp4")).frames).toBe(12);
  }, 60_000);

  it("the transition really blends: mid-fade sits between the shots",
    async () => {
      const s = spec({ shots: [{ look: "look-0", seconds: 2 },
        { look: "look-1", seconds: 2, into: { kind: "fade", seconds: 1 } }],
      fps: 12 });
      await renderSequence(s, out("fade.mp4"), fake);
      const p = planSequence(s);
      expect(probe(out("fade.mp4")).frames).toBe(p.totalFrames);
      const join = p.shots[1]!.startFrame;
      const before = colourAt(out("fade.mp4"), join - 2);
      const mid = colourAt(out("fade.mp4"), join + 6);
      const after = colourAt(out("fade.mp4"), join + 14);
      // red falls (200 -> 40), green rises (40 -> 160) across the fade
      expect(mid[0]!).toBeLessThan(before[0]! - 20);
      expect(mid[0]!).toBeGreaterThan(after[0]! + 20);
      expect(mid[1]!).toBeGreaterThan(before[1]! + 20);
      expect(mid[1]!).toBeLessThan(after[1]! - 20);
    }, 60_000);

  it("frames carry look time, tracks and the shot's own settings",
    async () => {
      const seen: { look: string; t: number; lift: unknown }[] = [];
      const s = spec();
      await renderSequence(s, out("seen.mp4"), async (shot, set, t, w, h,
        m) => { seen.push({ look: shot.look, t, lift: set["lift"] });
        return fake(shot, set, t, w, h, m); });
      const second = seen.filter((x) => x.look === "look-1");
      expect(second.length).toBe(24);
      expect(second[0]!.lift).toBe(0);
      expect(Number(second[23]!.lift)).toBeGreaterThan(0.9);
      expect(second[12]!.t).toBeCloseTo(1, 6);
    }, 60_000);

  it("refuses a bad spec before drawing any frame", async () => {
    let drawn = 0;
    await expect(renderSequence(spec({ width: 4000 }), out("no.mp4"),
      async (...a) => { drawn++; return fake(...a); }))
      .rejects.toBeInstanceOf(SequenceRefused);
    expect(drawn).toBe(0);
  });
});

describe("stills", () => {
  it("3840 wide PNG, 16:9", async () => {
    const r = await renderStill({ shot: { look: "look-0", seconds: 4 },
      at: 1, width: 3840, format: "png" }, out("s.png"), fake);
    expect([r.width, r.height]).toEqual([3840, 2160]);
    expect(probe(out("s.png")).w).toBe(3840);
    expect(statSync(out("s.png")).size).toBeGreaterThan(100);
  }, 60_000);

  it("a JPEG still, and a still taken from a sequence by time", async () => {
    const s = spec();
    const r = await renderStill({ sequence: s, at: 3.9, width: 640,
      format: "jpeg" }, out("t.jpg"), fake);
    expect(r.look).toBe("look-2");
    expect(probe(out("t.jpg")).w).toBe(640);
  }, 60_000);

  it("refuses a still wider than 3840", async () => {
    await expect(renderStill({ shot: { look: "look-0", seconds: 4 },
      at: 0, width: 4096, format: "png" }, out("x.png"), fake))
      .rejects.toBeInstanceOf(SequenceRefused);
  });
});
