// The Blender job and the sound plan are plain data: tested without
// Blender, on a timeline over probed (made-up) source facts.
import { describe, expect, it } from "vitest";
import { buildJob, unbuilt, type JobIn, DEFAULT_EXPORT }
  from "../src/blender-job";
import type { SourceInfo } from "../src/probe";
import { soundPlan } from "../src/soundplan";
import { readTimeline } from "../src/timeline";

const info = (frames: number, audio = true): SourceInfo => ({
  video: { width: 960, height: 540, fps: 30, frames, codec: "h264" },
  audio: audio ? { rate: 48000, channels: 2, codec: "aac" } : null,
  seconds: frames / 30, loudness: null });

function film(items: unknown[], extra: Record<string, unknown> = {}) {
  const r = readTimeline({ canvas: { width: 960, height: 540, fps: 30 },
    sources: [{ id: "a", path: "a.mp4" }, { id: "m", path: "m.wav" }],
    tracks: [{ id: "v1", kind: "video", items }, ...((extra.audio as
      unknown[]) ?? [])], ...(extra.rest as object ?? {}) });
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r.timeline;
}

const input = (t: ReturnType<typeof film>): JobIn => ({ t, base: "/",
  files: new Map([["a", "/a.mp4"], ["m", "/m.wav"]]),
  infos: new Map([["a", info(120)], ["m", info(0)]]), layers: {},
  export: DEFAULT_EXPORT, out: "/o.mp4", outDir: "/w",
  device: { compositor: "CPU", gpus: [] } });

describe("the Blender job", () => {
  it("turns speed, hold, reverse and reframe into plain numbers", () => {
    const t = film([{ id: "c1", source: "a", in: 1, out: 2, speed: 50 },
      { id: "c2", source: "a", in: 1, out: 2, hold: 1, effect: "freeze",
        join: { kind: "push", seconds: 0.5, props: {} } },
      { id: "c3", source: "a", in: 0, out: 2, reverse: true,
        reframe: { x: 0.7, y: 0.5, zoom: 2 } }]);
    const b = buildJob(input(t));
    if (!b.ok) throw new Error(JSON.stringify(b.refusals));
    const j = b.job as { clips: Record<string, unknown>[] };
    expect(j.clips[0]?.retime).toEqual([[0, 0], [30, 60]]);
    expect(j.clips[1]).toMatchObject({ hold: true, retime: null,
      outFrame: 60, joinFrames: 15 });
    expect(j.clips[2]).toMatchObject({ reverse: true, reframe:
      { x: 0.7, zoom: 2 } });
  });

  it("says what it does not build", () => {
    const t = film([{ id: "c1", source: "a", in: 0, out: 1,
      fix: { stabilise: { smoothing: 12, zoom: 0 } } },
    { id: "c2", source: "a", in: 0, out: 1, join: { kind: "swirl",
      seconds: 0.5, props: {} } }]);
    const msgs = unbuilt(t).map((r) => r.message).join(" | ");
    expect(msgs).toContain("stabilising");
    expect(msgs).toContain('no join "swirl"');
  });

  it("refuses a layer that has no file", () => {
    const t = film([{ id: "c1", source: "a", in: 0, out: 1 }],
      { rest: { layers: [{ id: "t", component: "headline", at: 0,
        seconds: 1, props: {} }] } });
    const b = buildJob(input(t));
    expect(b.ok).toBe(false);
  });
});

describe("the sound plan", () => {
  it("ducks the bed under the voice with attack and release", () => {
    const t = film([{ id: "c1", source: "a", in: 0, out: 6,
      audio: { mute: true } }], { audio: [
      { id: "a1", kind: "audio", items: [{ id: "bed", source: "m", at: 0,
        in: 0, out: 10, gainDb: -6, duck: { by: "vo", db: -12,
          attack: 0.2, release: 0.5 } }] },
      { id: "a2", kind: "audio", items: [{ id: "vo", source: "m", at: 3,
        in: 0, out: 2 }] }] });
    const infos = new Map([["a", info(180)], ["m", { ...info(0),
      video: null, seconds: 10 }]]);
    const plan = soundPlan(t, infos);
    const bed = plan.find((p) => p.id === "bed")!;
    const g = (s: number) => bed.keys.find((k) => k[0] === s)?.[1];
    const base = 10 ** (-6 / 20);
    expect(g(0)).toBeCloseTo(base, 3);
    expect(g(3.2)).toBeCloseTo(base * 10 ** (-12 / 20), 3);
    expect(g(5.5)).toBeCloseTo(base, 3);
  });
});
