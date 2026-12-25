// No frame is repeated to reach a rate: a source or a slow speed that
// cannot fill the film's rate is refused; a freeze is only a planned one
// (`hold` in the edit list). 24 stays 24.
import { describe, expect, it } from "vitest";
import { checkRanges } from "../src/render";
import { rungArgs } from "../src/hls-pack";
import { timelineSchema } from "../src/timeline";

const info = (fps: number) => new Map([["a", { seconds: 10,
  video: { width: 640, height: 360, fps, frames: fps * 10 } }]]) as never;
const tl = (fps: number, clip: object = {}) => timelineSchema.parse({
  canvas: { width: 640, height: 360, fps },
  sources: [{ id: "a", path: "a.mp4" }],
  tracks: [{ id: "v", kind: "video",
    items: [{ id: "c", source: "a", in: 0, out: 4, ...clip }] }] });
const why = (fps: number, src: number, clip: object = {}) =>
  checkRanges(tl(fps, clip), info(src)).map((r) => r.message).join(" ");

describe("the conform repeats no frame", () => {
  it("refuses a source slower than the film's rate", () => {
    expect(why(30, 24)).toMatch(/repeat/);
    expect(why(24, 24)).toBe("");
    expect(why(30, 29.97)).toBe("");
  });
  it("refuses slow motion the source has no frames for", () => {
    expect(why(30, 30, { speed: 50 })).toMatch(/repeat/);
    expect(why(30, 60, { speed: 50 })).toBe("");
  });
  it("lets a planned freeze through", () => {
    expect(why(30, 30, { hold: 2, effect: "freeze on the logo" }))
      .toBe("");
  });
});

describe("the web ladder keeps the source's frames", () => {
  const vf = (fps: number) => {
    const a = rungArgs("in.mp4", { name: "r360", width: 640, height: 360,
      videoKbps: 500, audioKbps: 0 }, fps, false, "/x");
    return a[a.indexOf("-vf") + 1] as string;
  };
  it("adds no rate filter that could repeat a frame", () => {
    for (const f of [23.976, 24, 29.97, 30]) expect(vf(f)).not.toMatch(/fps=/);
  });
  it("still thins a source above the ceiling", () => {
    expect(vf(120)).toMatch(/fps=/);
  });
});
