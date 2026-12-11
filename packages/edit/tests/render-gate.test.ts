// Every render path runs the same free checks first, with stand-ins:
// no render, no Blender, no Resolve, no paid call.
import { describe, expect, it } from "vitest";
import { blenderEngine } from "../src/blender";
import { draftEngine } from "../src/finishing";
import { gateRender } from "../src/render-gate";
import { renderTimeline, type RenderOptions } from "../src/render";
import { resolveEngine } from "../src/resolve";
import type { ResolveSession } from "../src/resolve-api";
import { readTimeline, type Timeline } from "../src/timeline";

function cut(): Timeline {
  const r = readTimeline({ canvas: { width: 480, height: 270, fps: 30 },
    sources: [{ id: "s", path: "none.mp4" }],
    tracks: [{ id: "v", kind: "video", items: [
      { id: "a", source: "s", in: 0, out: 4 }] }] });
  if (!r.ok) throw new Error("bad fixture");
  return r.timeline;
}
const opts = (mode: RenderOptions["mode"] = "final"): RenderOptions => ({
  base: ".", work: "/nonexistent/gate", mode,
  narration: { lines: { a: "l1" } } });

const touched: string[] = [];
const session = new Proxy({}, { get: (_t, k) => () => {
  touched.push(String(k));
  return Promise.reject(new Error("the session was used"));
} }) as ResolveSession;

const paths: [string, (t: Timeline, o: RenderOptions) =>
Promise<{ ok: boolean; refusals?: { message: string }[] }>][] = [
  ["renderTimeline", renderTimeline],
  ["draft engine", (t, o) => draftEngine.render(t, o)],
  ["blender engine", (t, o) => blenderEngine({ python: "/no/python" })
    .render(t, o)],
  ["resolve engine", (t, o) => resolveEngine({ session }).render(t, o)],
];

describe("render gate", () => {
  for (const [name, render] of paths) {
    it(`${name} refuses a narrated cut with no receipt`, async () => {
      const r = await render(cut(), opts());
      expect(r.ok).toBe(false);
      expect(JSON.stringify(r.refusals)).toContain("narration");
    });
    it(`${name} refuses a file that is missing`, async () => {
      const r = await render(cut(), { ...opts(), narration:
        undefined } as unknown as RenderOptions);
      expect(r.ok).toBe(false);
      expect(JSON.stringify(r.refusals)).toContain("no file none.mp4");
    });
  }
  it("the resolve session is not touched when the gate refuses", () => {
    expect(touched).toEqual([]);
  });
  it("gateRender refuses a missing file in words", async () => {
    const r = await gateRender(cut(), { base: ".", work: "x",
      mode: "draft" });
    expect("ok" in r && r.ok).toBe(false);
  });
});
