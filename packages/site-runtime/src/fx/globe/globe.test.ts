import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Env } from "../../capabilities";
import {
  arcFacesViewer, arcLine, arcProgress, chooseGlobeForm, DATA_LICENCE,
  DEFAULTS, drawnPart, EMIRATE_PINS, flatMapSvg, mapLabel, mountGlobe,
  parseArcs, projectDots, UAE_DOT_COUNT, viewAt, WORLD_DOT_COUNT,
} from "./index";
import { cityOf, ortho, PLACES } from "./geo";
import { EMIRATE_LINES, dotAt, layerShows } from "./dots";

const env: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };
const BOX = { w: 1440, h: 700 };
const cam = { cities: EMIRATE_PINS, zoom: 1, tilt: 14, sway: 4,
  period: 24000 };

describe("the default scene", () => {
  it("is the seven emirates, each with a pin", () => {
    expect(new Set(DEFAULTS.pins).size).toBe(7);
    expect(EMIRATE_LINES.map((e) => e.id).sort())
      .toEqual([...DEFAULTS.pins].sort());
    const svg = flatMapSvg({ w: 800, h: 520, lang: "en",
      pins: DEFAULTS.pins, arcs: DEFAULTS.arcs, labels: true });
    expect((svg.match(/class="pin"/g) ?? []).length).toBe(7);
    for (const id of DEFAULTS.pins) {
      expect(svg).toContain(`data-city="${id}"`);
      expect(svg).toContain(cityOf(id).en);
    }
  });
  it("draws the two default arcs between named cities", () => {
    expect(parseArcs(DEFAULTS.arcs).length).toBe(2);
    expect(() => parseArcs(["dubai"])).toThrow(/from>to/);
    expect(() => parseArcs(["dubai>paris"])).toThrow(/not a city/);
  });
});

describe("sample copy and data stay in the UAE (4fq)", () => {
  const OTHERS = new RegExp([
    "saudi", "oman", "qatar", "bahrain", "kuwait", "iran", "india",
    "pakistan", "yemen", "egypt", "jordan", "london", "paris", "new york",
    "عمان", "قطر", "البحرين", "الكويت", "السعودية", "إيران", "الهند",
  ].join("|"), "i");
  it("names no other country in any default text", () => {
    const words = [mapLabel("en"), mapLabel("ar"), ...DEFAULTS.pins,
      ...DEFAULTS.arcs, ...PLACES.cities.flatMap((c) => [c.en, c.ar]),
      flatMapSvg({ w: 800, h: 520, lang: "ar", pins: DEFAULTS.pins,
        arcs: DEFAULTS.arcs, labels: true })];
    for (const w of words) expect(w).not.toMatch(OTHERS);
  });
  it("keeps every dot inside the UAE box for the fine layer", () => {
    const [la, lo] = [PLACES.bounds.lat, PLACES.bounds.lon];
    for (let i = 0; i < UAE_DOT_COUNT; i++) {
      const [lat, lon] = dotAt("uae", i);
      expect(lat).toBeGreaterThanOrEqual(la[0]);
      expect(lat).toBeLessThanOrEqual(la[1]);
      expect(lon).toBeGreaterThanOrEqual(lo[0]);
      expect(lon).toBeLessThanOrEqual(lo[1]);
    }
  });
});

describe("the dot data and its licence", () => {
  it("files the Natural Earth public domain licence", () => {
    expect(DATA_LICENCE).toMatch(/public domain/);
    const txt = readFileSync(new URL("./data/NATURAL-EARTH.txt",
      import.meta.url), "utf8");
    expect(txt).toMatch(/Natural Earth/);
    expect(txt).toMatch(/public domain/);
  });
  it("puts land dots on land and none in the open Pacific", () => {
    const near = (lat: number, lon: number, d: number): boolean =>
      Array.from({ length: WORLD_DOT_COUNT }, (_, i) => dotAt("world", i))
        .some(([a, b]) => Math.abs(a - lat) < d && Math.abs(b - lon) < d);
    expect(near(23, 10, 2.1)).toBe(true);      // the Sahara
    expect(near(-25, 133, 2.1)).toBe(true);    // central Australia
    expect(near(0, -140, 8)).toBe(false);      // open Pacific
  });
});

describe("the flat map is the still form", () => {
  it("is chosen for reduced motion, data saver, low memory, no canvas", () => {
    expect(chooseGlobeForm({ ...env, reducedMotion: true }, true).form)
      .toBe("still");
    expect(chooseGlobeForm({ ...env, saveData: true }, true).form)
      .toBe("still");
    expect(chooseGlobeForm({ ...env, lowMemory: true }, true).form)
      .toBe("still");
    expect(chooseGlobeForm(env, false).form).toBe("still");
    expect(chooseGlobeForm(env, true).form).toBe("globe");
  });
  it("is what a mount puts in the page under reduced motion", () => {
    const attrs: Record<string, string> = {};
    const el = { dataset: {} as Record<string, string>, innerHTML: "",
      setAttribute: (k: string, v: string) => { attrs[k] = v; },
      ownerDocument: { createElement: () => ({ getContext: () => null }) } };
    const h = mountGlobe(el as never, { ...env, reducedMotion: true });
    expect(h.form()).toBe("still");
    expect(h.reason()).toBe("reduced motion");
    expect(el.dataset.form).toBe("still");
    expect(el.innerHTML).toContain("<svg");
    expect(attrs["role"]).toBe("img");
    expect(attrs["aria-label"]).toBe(mapLabel("en"));
    expect(h.frames()).toBe(0);
  });
  it("does not move the geography for Arabic, only the words", () => {
    const o = { w: 800, h: 520, pins: DEFAULTS.pins, arcs: DEFAULTS.arcs,
      labels: false };
    const [en, ar] = (["en", "ar"] as const).map((lang) =>
      flatMapSvg({ ...o, lang }).replace(/aria-label="[^"]*"/, ""));
    expect(ar).toBe(en);
    const named = flatMapSvg({ ...o, lang: "ar", labels: true });
    expect(named).toContain('direction="rtl"');
    expect(named).toContain(cityOf("dubai").ar);
  });
});

describe("one projection with the video studio", () => {
  it("lands each arc's ends on its city dots in every frame", () => {
    for (const ms of [0, 4000, 9000, 15000, 21000]) {
      const v = viewAt(cam, BOX, ms);
      for (const pair of parseArcs(DEFAULTS.arcs)) {
        const line = arcLine(pair, v, DEFAULTS.lift);
        const [a, b] = pair.map((c) => ortho(v, c.lat, c.lon).p);
        const [first, last] = [line[0], line[line.length - 1]];
        expect(first?.[0]).toBeCloseTo(a?.[0] ?? NaN, 6);
        expect(first?.[1]).toBeCloseTo(a?.[1] ?? NaN, 6);
        expect(last?.[0]).toBeCloseTo(b?.[0] ?? NaN, 6);
        expect(last?.[1]).toBeCloseTo(b?.[1] ?? NaN, 6);
      }
    }
  });
  it("fits the camera exactly as the studio globe does", async () => {
    const { viewOf } = await import(
      "../../../../studio/src/families/geo/globe");
    const o = { cities: ["dubai", "abu-dhabi"], zoom: 1.3, tilt: 14,
      sway: 4, period: 24000 };
    const pr = { arcs: "dubai>abu-dhabi", tilt: 14, spin: 4, zoom: 1.3 };
    const ctx = { frame: 44.5, length: 90 };
    const sv = viewOf(pr as never, ctx as never,
      { x: 0, y: 0, ...BOX });
    const wv = viewAt(o, BOX, 0);
    for (const key of ["lat", "lon", "k", "cx", "cy"] as const) {
      expect(wv[key]).toBeCloseTo(sv[key], 6);
    }
  });
});

describe("arcs", () => {
  const line = arcLine(parseArcs(["dubai>fujairah"])[0] as never,
    viewAt(cam, BOX, 0), 0.8);
  it("draw by length: half the time is half the line", () => {
    const len = (p: readonly (readonly number[])[]): number =>
      p.slice(1).reduce((s, q, i) => s + Math.hypot(
        (q[0] as number) - ((p[i] as number[])[0] as number),
        (q[1] as number) - ((p[i] as number[])[1] as number)), 0);
    expect(drawnPart(line, 0)).toEqual([]);
    expect(drawnPart(line, 1).length).toBe(line.length);
    expect(len(drawnPart(line, 0.5))).toBeCloseTo(len(line) / 2, 4);
  });
  it("start one after another and finish exactly", () => {
    const tm = { delay: 300, duration: 1400, stagger: 500 };
    expect(arcProgress(0, 0, tm)).toBe(0);
    expect(arcProgress(1, 700, tm)).toBe(0);
    expect(arcProgress(0, 1000, tm)).toBeGreaterThan(arcProgress(1, 1000, tm));
    expect(arcProgress(1, 5000, tm)).toBe(1);
  });
  it("are skipped when a city turns to the far side", () => {
    const pair = parseArcs(["dubai>fujairah"])[0] as never;
    expect(arcFacesViewer(pair, viewAt(cam, BOX, 0))).toBe(true);
    const away = { ...viewAt(cam, BOX, 0), lon: 55 + 180 };
    expect(arcFacesViewer(pair, away)).toBe(false);
  });
});

describe("dots and the camera", () => {
  it("project only near-side dots that fall inside the box", () => {
    const v = viewAt(cam, BOX, 0);
    const pts = projectDots("uae", v, BOX);
    expect(pts.length / 2).toBeGreaterThan(300);
    for (let i = 0; i < pts.length; i += 2) {
      expect(pts[i]).toBeGreaterThanOrEqual(-8);
      expect(pts[i] as number).toBeLessThanOrEqual(BOX.w + 8);
    }
    const back = projectDots("uae", { ...v, lon: v.lon + 180 }, BOX);
    expect(back.length).toBe(0);
  });
  it("shows the fine layer close up and the world layer far off", () => {
    const close = viewAt(cam, BOX, 0);
    expect(layerShows("uae", close)).toBe(true);
    expect(layerShows("world", close)).toBe(false);
    const far = viewAt({ ...cam, zoom: 0.03 }, BOX, 0);
    expect(layerShows("world", far)).toBe(true);
    expect(layerShows("uae", far)).toBe(false);
  });
  it("rests when there is no sway or no time", () => {
    const a = viewAt({ ...cam, sway: 0 }, BOX, 9000);
    const b = viewAt(cam, BOX, 0);
    expect(a.lon).toBeCloseTo(b.lon, 9);
    expect(viewAt(cam, BOX, 6000).lon).toBeGreaterThan(b.lon);
  });
});
