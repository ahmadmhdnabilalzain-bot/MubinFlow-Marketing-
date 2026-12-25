// Review of the film code: a frame is never repeated to reach a rate.
import { describe, expect, it } from "vitest";
import { checkRanges } from "../src/render";
import { readTimeline } from "../src/timeline";

const cut = (clip: object = {}, fps = 30) => {
  const r = readTimeline({ canvas: { width: 1080, height: 1920, fps },
    sources: [{ id: "s1", path: "/a.mp4" }],
    tracks: [{ id: "v", kind: "video",
      items: [{ id: "c1", source: "s1", in: 0, out: 2, ...clip }] }] });
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r.timeline;
};
const from = (fps: number) => new Map([["s1", { seconds: 10,
  video: { width: 1080, height: 1920, fps, frames: fps * 10,
    codec: "h264" }, audio: null, loudness: null }]]);
const why = (clip: object, source: number, canvas = 30) =>
  checkRanges(cut(clip, canvas), from(source)).map((r) => r.message)
    .join();

describe("a clip that would repeat frames", () => {
  it("is refused when its source is slower than the canvas", () => {
    expect(why({}, 24)).toMatch(/would repeat/);
  });
  it("is refused when slow motion has too few frames", () => {
    expect(why({ speed: 50 }, 30)).toMatch(/would repeat/);
    expect(why({ ramp: { at: 0.5, to: 40, seconds: 0.5,
      holdSeconds: 0.5 } }, 30)).toMatch(/would repeat/);
  });
  it("is refused where the repeat would show: once a second", () => {
    expect(why({}, 24, 25)).toMatch(/would repeat/);
    expect(why({}, 29, 30)).toMatch(/would repeat/);
  });
  it("runs when the frames are there", () => {
    expect(why({}, 23.976, 24)).toBe("");
    expect(why({}, 24, 24)).toBe("");
    expect(why({}, 29.97)).toBe("");
    expect(why({ speed: 50 }, 60)).toBe("");
    expect(why({}, 60)).toBe("");
  });
});

describe("a freeze", () => {
  const read = (clip: object) => readTimeline({
    canvas: { width: 1080, height: 1920, fps: 30 },
    sources: [{ id: "s1", path: "/a.mp4" }],
    tracks: [{ id: "v", kind: "video",
      items: [{ id: "c1", source: "s1", in: 1, out: 2, ...clip }] }] });
  it("is refused as padding and passes as a named effect", () => {
    expect(JSON.stringify(read({ hold: 2 }))).toMatch(/never padding/);
    expect(read({ hold: 2, effect: "freeze on the smile" }).ok)
      .toBe(true);
  });
  it("is not offered as the remedy for too few frames", () => {
    expect(why({}, 24)).not.toMatch(/freeze|hold/);
  });
});
