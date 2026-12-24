// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from "vitest";
import { checkSize } from "../src/blender-tpl-common";
import { exportFromProfile } from "../src/deliver";
import { refuse } from "../src/refuse";
import { readTimeline } from "../src/timeline";

const base = { width: 1080, height: 1920, fps: 25, out: "/o",
  report: "/r" };
const timeline = (width: number, height: number) => ({
  canvas: { width, height, fps: 30 },
  sources: [{ id: "s1", path: "/a.mp4" }],
  tracks: [{ id: "v", kind: "video",
    items: [{ id: "c1", source: "s1", in: 0, out: 2 }] }],
});

describe("the edit", () => {
  it("refuses a 4K timeline", () => {
    expect(readTimeline(timeline(1920, 1080)).ok).toBe(true);
    const r = readTimeline(timeline(3840, 2160));
    expect(JSON.stringify(r)).toMatch(/1080p or 720p/);
  });
  it("refuses a 4K export through any profile", () => {
    const p = { id: "x", pixels: { deliver: { w: 3840, h: 2160 } } };
    const t = { canvas: { width: 3840, height: 2160, fps: 25 } };
    const r = exportFromProfile(p as never, t as never);
    expect(JSON.stringify(r)).toMatch(/1080p or 720p/);
  });
  it("refuses a 4K Blender template, with no way to ask", () => {
    const r = checkSize({ ...base, width: 3840, height: 2160,
      allow4k: true } as never);
    expect(r.map((x) => x.message).join()).toMatch(/1080p or 720p/);
  });
});

describe("enlarging", () => {
  it("is refused with the film rule as the reason", () => {
    expect(refuse("enlarge").refusal).toMatch(/never enlarged past 1080p/);
  });
});
