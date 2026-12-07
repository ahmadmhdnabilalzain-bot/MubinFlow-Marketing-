// A thirty-second cut of twelve clips with a grade, joins, a title
// and mixed sound, rendered twice into folders of their own: the same
// file both times.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { lookAt } from "../src/look";
import { music } from "./support/music";
import { renderTimeline } from "../src/render";
import { readTimeline, type Timeline } from "../src/timeline";
import { toOtio } from "../src/otio";
import { SET, useSet, work } from "./support/env";

useSet();

const ORDER = ["a1", "a2", "dark", "warm", "cool", "a3", "take1", "shaky",
  "take2", "a2", "warm", "a1"];

async function film(n = ORDER.length): Promise<Timeline> {
  const order = ORDER.slice(0, n);
  const bed = await music(120, 0.12, 31);
  const ids = [...new Set(order)];
  const r = readTimeline({ title: "Made-up cut",
    canvas: { width: 480, height: 270, fps: 30 },
    sources: [...ids.map((id) => ({ id, path: SET[id] as string })),
      { id: "bed", path: bed }],
    tracks: [{ id: "v1", kind: "video", items: order.map((id, i) => ({
      id: `k${i + 1}`, source: id, in: 0.1, out: 2.9,
      audio: { gainDb: -6, mute: i % 3 !== 0 },
      ...(i === 2 ? { grade: { exposure: 3.4, gamma: 1 } } : {}),
      ...(i === 7 ? { fix: { stabilise: { smoothing: 12, zoom: 0 } } }
        : {}),
      ...(i > 0 ? { join: { kind: "dissolve", seconds: 0.3,
        props: {} } } : {}) })) },
    { id: "a1", kind: "audio", items: [{ id: "music", source: "bed", at: 0,
      gainDb: -9, fadeIn: 1, fadeOut: 2 }] }],
    grade: { contrast: 1.05, saturation: 1.05 },
    layers: [{ id: "title", component: "headline", at: 1, seconds: 3,
      props: { text: { lang: "en", text: "Made up" }, panel: "solid" } }],
    finish: [{ id: "vg", kind: "vignette", props: { amount: 0.25 } }] });
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r.timeline;
}

describe("a thirty-second cut", () => {
  it("renders the same file twice", async () => {
    const t = await film();
    const shas: string[] = [];
    let first = "";
    for (const name of ["film-one", "film-two"]) {
      const r = await renderTimeline(t, { base: "/", work: work(name),
        mode: "final" });
      if (!r.ok) throw new Error(JSON.stringify(r.refusals));
      shas.push(r.measures.sha256 as string);
      first ||= r.file as string;
      expect(r.plan).toHaveLength(12);
      expect(Math.abs(r.measures.seconds - 30)).toBeLessThan(0.6);
      expect(r.measures.loudnessLufs).not.toBeNull();
    }
    expect(shas[0]).toBe(shas[1]);
    const l = await lookAt(first, { scan: false, sheetTo:
      `${work("film-sheet")}/sheet.png`, times: [0.5, 2, 4, 7, 10, 13, 17,
        20, 23, 26, 28, 29.5] });
    expect(l.info.audio).not.toBeNull();
    fs.copyFileSync(first, `${work("film-final")}/film.mp4`);
  });

  it("draft is half size; stills are frames; OTIO has the shape", async () => {
    const t = await film(3);
    const d = await renderTimeline(t, { base: "/", work: work("film-draft"),
      mode: "draft" });
    if (!d.ok) throw new Error("draft");
    const l = await lookAt(d.file as string, { scan: false });
    expect(l.info.video).toMatchObject({ width: 240, height: 134 });
    const s = await renderTimeline(t, { base: "/", work: work("film-stills"),
      mode: "stills", times: [1.5, 12] });
    if (!s.ok) throw new Error("stills");
    expect(s.frames).toHaveLength(2);
    const o = toOtio(t) as { OTIO_SCHEMA: string; tracks: { children:
      { children: { OTIO_SCHEMA: string }[] }[] } };
    expect(o.OTIO_SCHEMA).toBe("Timeline.1");
    const kinds = o.tracks.children[0]!.children.map((c) => c.OTIO_SCHEMA);
    expect(kinds.filter((k) => k === "Clip.2")).toHaveLength(3);
    expect(kinds.filter((k) => k === "Transition.1")).toHaveLength(2);
  });

  it("refuses a range past the end of a source", async () => {
    const t = await film(2);
    const bad = structuredClone(t);
    (bad.tracks[0] as { items: { out: number }[] }).items[0]!.out = 9;
    const r = await renderTimeline(bad, { base: "/", work: work("bad"),
      mode: "final" });
    expect(r.ok).toBe(false);
  });
});
