// Interchange: write the timeline as OTIO, FCPXML and EDL, read each
// back, and compare what a professional program would see.
import { describe, expect, it } from "vitest";
import { fromCdl, toCdl } from "../src/cdl";
import { fromEdl, toEdl } from "../src/edl";
import { fromFcpxml, toFcpxml } from "../src/fcpxml";
import { sameView, viewOf } from "../src/interchange";
import { fromOtio, toOtio } from "../src/otio";
import { readTimeline, videoTrack } from "../src/timeline";

function sample() {
  const r = readTimeline({ title: "Round trip",
    canvas: { width: 480, height: 270, fps: 30 },
    sources: [{ id: "wide", path: "/media/wide.mov" },
      { id: "close", path: "/media/close one.mov" }],
    tracks: [{ id: "v1", kind: "video", items: [
      { id: "k1", source: "wide", in: 1, out: 3.5, grade: {
        exposure: 0.8, temperature: 0.2, contrast: 1.1, saturation: 0.9,
        lift: [0.01, 0, -0.02], gamma: 1.2 } },
      { id: "k2", source: "close", in: 0.5, out: 2.5, speed: 50,
        join: { kind: "dissolve", seconds: 0.4, props: { ease: "linear" } } },
      { id: "k3", source: "wide", in: 4, out: 6, join: { kind: "dissolve",
        seconds: 0.3 }, grade: { gain: [1.1, 1, 0.9] } }] }],
    look: { lut: "looks/teal.cube", strength: 0.8, protectSkin: true },
    layers: [{ id: "t1", component: "headline", at: 1, seconds: 2,
      props: { text: { lang: "en", text: "Hi" } } }] });
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r.timeline;
}

describe("a round trip keeps the edit", () => {
  const t = sample();
  const view = viewOf(t);

  it("OTIO: the same timeline, whole", () => {
    const doc = JSON.parse(JSON.stringify(toOtio(t)));
    expect(doc.OTIO_SCHEMA).toBe("Timeline.1");
    const back = fromOtio(doc);
    expect(back).toEqual(t);
    expect(sameView(viewOf(back), view)).toBe(true);
  });

  it("OTIO: an edit made in other software comes back", () => {
    const doc = JSON.parse(JSON.stringify(toOtio(t)));
    const clip = doc.tracks.children[0].children.find((c: { name: string }) =>
      c.name === "k1");
    clip.source_range.duration.value -= 15;
    const back = fromOtio(doc);
    const k1 = viewOf(back).clips[0];
    expect(k1?.outFrame).toBe(viewOf(t).clips[0]!.outFrame - 15);
  });

  it("FCPXML: the same timeline, whole", () => {
    const xml = toFcpxml(t);
    expect(xml).toContain('<fcpxml version="1.10">');
    const back = fromFcpxml(xml);
    expect(sameView(viewOf(back), view)).toBe(true);
    expect(back.layers).toEqual(t.layers);
    expect(back.canvas).toEqual(t.canvas);
  });

  it("EDL: source, in, out, speed, join and grade", () => {
    const text = toEdl(t);
    expect(text).toContain("FCM: NON-DROP FRAME");
    expect(text).toContain("*ASC_SOP");
    const back = fromEdl(text, t.canvas);
    const v = viewOf(back);
    expect(v.clips.map((c) => [c.id, c.source, c.inFrame, c.outFrame,
      c.speed, c.join])).toEqual(view.clips.map((c) => [c.id, c.source,
      c.inFrame, c.outFrame, c.speed, c.join]));
    expect(v.clips.map((c) => c.cdl)).toEqual(view.clips.map((c) => c.cdl));
  });

  it("CDL values come back as a grade with the same CDL", () => {
    const g = videoTrack(t)!.items[0]!.grade!;
    expect(toCdl(fromCdl(toCdl(g)))).toEqual(toCdl(g));
  });
});
