// Review round (cap-batch3): faults found in the first build.
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { checkSpec, renderSequence, renderStill, SequenceRefused }
  from "../src/index";
import type { SequenceSpec, Shot } from "../src/index";
import { fake, probe } from "./helpers";

const dir = mkdtempSync(path.join(os.tmpdir(), "seq-review-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const shot = (n: number, o: Partial<Shot> = {}): Shot =>
  ({ look: `look-${n}`, seconds: 1.1, ...o });
const base = (shots: Shot[], o: Partial<SequenceSpec> = {}):
  SequenceSpec => ({ shots, width: 320, fps: 24, format: "mp4", ...o });

describe("a cut between two transitions", () => {
  it("renders, and the file has the planned frame count", async () => {
    const spec = base([shot(0), shot(1, { into: { kind: "fade",
      seconds: 0.3 } }), shot(2, { into: { kind: "cut", seconds: 0 } }),
    shot(0, { into: { kind: "wipeleft", seconds: 0.3 } })]);
    const f = path.join(dir, "cut-mid.mp4");
    const r = await renderSequence(spec, f, fake);
    expect(probe(f).frames).toBe(r.plan.totalFrames);
  }, 60_000);
});

describe("an aspect that cannot make a picture is refused", () => {
  const asp = (a: [number, number], width = 640) =>
    checkSpec(base([shot(0)], { aspect: a, width }));
  it("zero, negative, NaN and infinite sides", () => {
    for (const a of [[0, 0], [16, 0], [0, 9], [-16, 9], [NaN, 9],
      [16, Infinity]] as [number, number][])
      expect(asp(a).ok, a.join(":")).toBe(false);
  });
  it("a sliver that rounds to no height", () => {
    expect(asp([100000, 1], 3840).ok).toBe(false);
  });
  it("still accepts the usual shapes", () => {
    for (const a of [[16, 9], [9, 16], [1, 1], [4, 5]] as [number, number][])
      expect(asp(a, 640).ok, a.join(":")).toBe(true);
  });
  it("a still refuses a bad aspect too", async () => {
    await expect(renderStill({ shot: shot(0, { seconds: 4 }), at: 1,
      width: 640, aspect: [0, 9], format: "png" }, path.join(dir, "a.png"),
    fake)).rejects.toBeInstanceOf(SequenceRefused);
  });
});

describe("track and look times must be numbers", () => {
  const withTrack = (t: object) => checkSpec(base([shot(0, { tracks: [
    { param: "lift", from: 0, to: 1, ...t }] })]));
  it("refuses a NaN or infinite start or end", () => {
    expect(withTrack({ start: NaN }).ok).toBe(false);
    expect(withTrack({ end: Infinity }).ok).toBe(false);
  });
  it("refuses a look start that is not a number", () => {
    expect(checkSpec(base([shot(0, { lookStart: NaN })])).ok).toBe(false);
  });
});

describe("a single-shot still is checked like a sequence shot", () => {
  const still = (s: Shot, at = 1) => renderStill({ shot: s, at, width: 640,
    format: "png" }, path.join(dir, "s.png"), fake);
  it("refuses an easing that does not exist, not a TypeError", async () => {
    const s = shot(0, { seconds: 4, tracks: [{ param: "lift", from: 0,
      to: 1, ease: "bounce" as never }] });
    await expect(still(s)).rejects.toBeInstanceOf(SequenceRefused);
  });
  it("refuses a time that is not finite", async () => {
    await expect(still(shot(0, { seconds: 4 }), Infinity))
      .rejects.toBeInstanceOf(SequenceRefused);
  });
});
