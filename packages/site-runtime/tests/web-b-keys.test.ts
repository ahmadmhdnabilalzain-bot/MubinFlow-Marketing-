import { describe, expect, it } from "vitest";
import {
  fillKeys, lanes, lastLook, padded, resolveKeys, stopsCss,
  type KeysSpec,
} from "../src/web-b/keys/spec";
import { chooseMode } from "../src/scroll-timeline/spec";

const three = (a: number, b: number, c: number) => [
  { at: 0, look: { opacity: a } }, { at: 0.5, look: { opacity: b } },
  { at: 1, look: { opacity: c } }];
const spec = (extra: Partial<KeysSpec> = {}): KeysSpec => ({
  tracks: [{ target: "#a", stops: three(0, 1, 0) },
    { target: "#b", stops: three(1, 0, 1) }], ...extra });

describe("a group has many tracks of three or more stops", () => {
  it("accepts two tracks of three stops", () => {
    const r = resolveKeys(spec());
    expect(r.ok && r.tracks.length).toBe(2);
  });
  it("refuses one track, naming the count", () => {
    const r = resolveKeys({ tracks: [spec().tracks[0]!] });
    expect(r).toEqual({ ok: false,
      reason: "a group needs 2 tracks or more, got 1" });
  });
  it("refuses a track of two stops, naming which", () => {
    const s = spec();
    s.tracks[1]!.stops.pop();
    const r = resolveKeys(s);
    expect(r).toEqual({ ok: false,
      reason: "track 1 has 2 stops, needs 3 or more" });
  });
  it("refuses stops that do not rise, or leave 0..1", () => {
    const s = spec();
    s.tracks[0]!.stops[1]!.at = 0;
    expect(resolveKeys(s)).toMatchObject({ ok: false,
      reason: expect.stringContaining("must rise") });
    const t = spec();
    t.tracks[0]!.stops[2]!.at = 1.2;
    expect(resolveKeys(t)).toMatchObject({ ok: false,
      reason: expect.stringContaining("outside 0..1") });
  });
});

describe("anchors are shared across elements", () => {
  const anchors = { in: 0, show: 0.3, hold: 0.7, out: 1 };
  const named = (): KeysSpec => ({ anchors, tracks: [
    { target: "#a", stops: [{ at: "in", look: { opacity: 0 } },
      { at: "show", look: { opacity: 1 } },
      { at: "out", look: { opacity: 0 } }] },
    { target: "#b", stops: [{ at: "in", look: { x: 0 } },
      { at: "show", look: { x: 10 } }, { at: "hold", look: { x: 10 } },
      { at: "out", look: { x: 40 } }] }] });
  it("puts the same anchor at the same place in every track", () => {
    const r = resolveKeys(named());
    if (!r.ok) throw new Error(r.reason);
    const at = (i: number, n: number) => r.tracks[i]!.keys[n]!.at;
    expect(at(0, 1)).toBe(0.3);
    expect(at(1, 1)).toBe(0.3);
    expect(at(0, 2)).toBe(at(1, 3));
  });
  it("moves every track when one anchor moves", () => {
    const moved = named();
    moved.anchors = { ...anchors, show: 0.4 };
    const r = resolveKeys(moved);
    if (!r.ok) throw new Error(r.reason);
    expect(r.tracks.map((t) => t.keys[1]!.at)).toEqual([0.4, 0.4]);
  });
  it("writes the same percentage into each track's keyframes", () => {
    const r = resolveKeys(named());
    if (!r.ok) throw new Error(r.reason);
    const css = r.tracks.map((t, i) => stopsCss(`k${i}`, t.keys));
    for (const c of css) expect(c).toContain("30%{");
  });
  it("refuses an anchor that is not defined or out of range", () => {
    const s = named();
    s.tracks[0]!.stops[1]!.at = "nope";
    expect(resolveKeys(s)).toMatchObject({ ok: false,
      reason: 'track 0: anchor "nope" is not defined' });
    const t = named();
    t.anchors = { ...anchors, show: 3 };
    expect(resolveKeys(t)).toMatchObject({ ok: false,
      reason: 'track 0: anchor "show" is outside 0..1' });
  });
});

describe("stops become keyframes and motion lanes", () => {
  const keys = [{ at: 0.2, look: { opacity: 0, translateX: "0px" } },
    { at: 0.5, look: { opacity: 1 } },
    { at: 0.9, look: { translateX: "30px" } }];
  it("fills a property a stop leaves out from the one before", () => {
    const f = fillKeys(keys);
    expect(f.map((k) => k.look)).toEqual([
      { opacity: 0, translateX: "0px" }, { opacity: 1, translateX: "0px" },
      { opacity: 1, translateX: "30px" }]);
  });
  it("writes dashed names, a percentage a stop, and held ends", () => {
    expect(stopsCss("k", keys)).toBe(
      "@keyframes k{0%{opacity:0;translate-x:0px}" +
      "20%{opacity:0;translate-x:0px}50%{opacity:1;translate-x:0px}" +
      "90%{opacity:1;translate-x:30px}100%{opacity:1;translate-x:30px}}");
  });
  it("writes no extra stop where a track already spans 0 to 100", () => {
    expect(stopsCss("k", three(0, 1, 0))).toBe(
      "@keyframes k{0%{opacity:0}50%{opacity:1}100%{opacity:0}}");
  });
  it("makes one value list a property, with the stop times", () => {
    expect(lanes(keys)).toEqual({ times: [0.2, 0.5, 0.9], values: {
      opacity: [0, 1, 1], translateX: ["0px", "0px", "30px"] } });
  });
  it("pads motion lanes to run from 0 to 1, holding the ends", () => {
    const p = padded(keys);
    expect(p.map((k) => k.at)).toEqual([0, 0.2, 0.5, 0.9, 1]);
    expect(p[0]!.look).toEqual(keys[0]!.look);
    expect(p[4]!.look).toEqual(keys[2]!.look);
  });
  it("does not pad a track that already spans 0 to 1", () => {
    expect(padded(three(0, 1, 0)).length).toBe(3);
  });
});

describe("modes", () => {
  it("is native where timelines exist, Motion otherwise", () => {
    expect(chooseMode(false, { native: true })).toBe("native");
    expect(chooseMode(false, { native: false })).toBe("motion");
  });
  it("shows the last stop of each track when still", () => {
    expect(chooseMode(true, { native: true })).toBe("still");
    expect(lastLook([{ at: 0, look: { opacity: 0 } },
      { at: 0.5, look: { opacity: 1 } },
      { at: 1, look: { opacity: 0.4, scale: 2 } }])).toEqual({
      opacity: 0.4, scale: 2 });
  });
});
