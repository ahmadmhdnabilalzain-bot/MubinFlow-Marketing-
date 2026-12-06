// Looking before cutting, aligning, beats and takes, on made-up
// footage rendered by the studio.
import { describe, expect, it } from "vitest";
import { alignByEnvelope, beatGrid } from "../src/audio";
import { cutOnBeat, multicam } from "../src/cut";
import { lookAt } from "../src/look";
import { compareTakes, recordChoice } from "../src/takes";
import { readTimeline } from "../src/timeline";
import { layout } from "../src/layout";
import { music } from "./support/music";
import { SET, plain, useSet, work } from "./support/env";

useSet();
const FRAME = 1 / 30;

describe("looking", () => {
  it("measures a source, finds its shot change, makes a sheet", async () => {
    const out = work("look");
    const l = await lookAt(SET.joined as string, { sheetTo: `${out}/s.png` });
    expect(l.info.video).toMatchObject({ width: 480, height: 270, fps: 30 });
    expect(l.info.seconds).toBeCloseTo(6, 1);
    expect(l.scan?.cutsAt).toHaveLength(1);
    expect(Math.abs((l.scan?.cutsAt[0] as number) - 3)).toBeLessThan(FRAME);
    expect(l.shots).toHaveLength(2);
    const [a, b] = l.shots.map((s) => s.measures);
    expect(a?.balance.cast).toBe("neutral");
    expect(b?.balance.cast).toBe("warm");
    expect(l.sheet).toBeTruthy();
  });

  it("finds no cut in a steady shot and reports loudness", async () => {
    const l = await lookAt(SET.a1 as string, { scan: true });
    expect(l.scan?.cutsAt).toEqual([]);
    expect(l.info.audio?.rate).toBe(48000);
    expect(l.info.loudness?.integrated).toBeLessThan(0);
  });
});

describe("angles of one moment, aligned by the clap", () => {
  it("finds each angle's offset to within a frame", async () => {
    const truth = { a2: 0.35 - 0.8, a3: 0.35 - 0.5 };
    for (const k of ["a2", "a3"] as const) {
      const o = await alignByEnvelope(SET.a1 as string, SET[k] as string);
      expect(Math.abs(o.offsetSec - truth[k])).toBeLessThan(FRAME);
      expect(o.confidence).toBeGreaterThan(5);
      expect(Math.abs((o.clapB as number) - (k === "a2" ? 0.8 : 0.5)))
        .toBeLessThan(0.02);
    }
  });

  it("builds a multi-camera cut whose clap lands together", async () => {
    const base = readTimeline(plain(["a1", "a2", "a3"]));
    if (!base.ok) throw new Error("setup");
    const offs = { a1: 0, a2: -0.45, a3: -0.15 };
    const t = multicam(base.timeline, { from: 0.35, until: 2.35, offsets:
      offs, cuts: [{ at: 0.35, angle: "a1" }, { at: 1.0, angle: "a2" },
        { at: 1.6, angle: "a3" }] });
    const items = (t.tracks[0] as { items: { in: number; source: string }[] })
      .items;
    expect(items.map((c) => c.source)).toEqual(["a1", "a2", "a3"]);
    // the cut to a2 at common time 1.0 is at a2's own 1.45 s
    expect(items[1]?.in).toBeCloseTo(1.45, 5);
  });
});

describe("cutting on a beat", () => {
  it("finds the tempo and phase of music, and moves cuts onto it", async () => {
    const m = await music(120, 0.12, 12);
    const g = await beatGrid(m);
    expect(Math.abs((g?.bpm as number) - 120)).toBeLessThan(1);
    expect(Math.abs((g?.firstBeat as number) - 0.12)).toBeLessThan(0.03);
    const base = readTimeline(plain(["a1", "a2", "a3", "warm"], {}, 1.2, 0.5));
    if (!base.ok || !g) throw new Error("setup");
    const r = cutOnBeat(base.timeline, g, 0.25);
    expect(r.moved.length).toBeGreaterThan(0);
    let at = 0;
    for (const p of layout(r.timeline).slice(0, -1)) {
      at = (p.start + p.frames) / 30;
      const near = Math.min(...g.beats.map((b) => Math.abs(b - at)));
      expect(near).toBeLessThan(0.035);
    }
  });
});

describe("choosing among takes", () => {
  it("lays takes side by side and records the choice", async () => {
    const out = work("takes");
    const tab = await compareTakes([{ id: "take1", file: SET.take1 as string },
      { id: "take2", file: SET.take2 as string }], out);
    expect(tab.rows).toHaveLength(2);
    const [a, b] = tab.rows;
    expect((a?.measures.sharpness as number)).toBeGreaterThan(
      (b?.measures.sharpness as number) * 1.2);
    const base = readTimeline(plain(["take1", "take2"]));
    if (!base.ok) throw new Error("setup");
    const t = recordChoice(base.timeline, { shot: "move", takes: [
      "take1", "take2"], chosen: "take1", why: "sharper; same light" });
    expect(t.decisions).toHaveLength(1);
    expect(() => recordChoice(base.timeline, { shot: "move", takes: [
      "take1", "take2"], chosen: "take3", why: "not a take at all" }))
      .toThrow();
  });
});
