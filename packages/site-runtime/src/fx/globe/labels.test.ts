import { describe, expect, it } from "vitest";
import { DEFAULTS, flatMapSvg } from "./index";
import { flatLabels, LABEL_PX, PIN_R } from "./uae-map";
import { placeLabels, textWidth } from "./labels";

const SIZES = [{ w: 1440, h: 720 }, { w: 768, h: 520 }, { w: 375, h: 375 }];

describe("pin names on the flat map", () => {
  for (const lang of ["en", "ar"] as const) {
    for (const s of SIZES) {
      it(`overlap nothing at ${s.w} wide in ${lang}`, () => {
        const names = flatLabels({ ...s, lang, pins: DEFAULTS.pins,
          arcs: DEFAULTS.arcs, labels: true });
        expect(names.length).toBe(7);
        for (const n of names) {
          expect(n.clear).toBe(true);
          expect(n.box.x0).toBeGreaterThanOrEqual(0);
          expect(n.box.x1).toBeLessThanOrEqual(s.w);
          expect(n.box.y0).toBeGreaterThanOrEqual(0);
          expect(n.box.y1).toBeLessThanOrEqual(s.h);
        }
        names.forEach((a, i) => names.slice(i + 1).forEach((b) => {
          const apart = a.box.x1 <= b.box.x0 || b.box.x1 <= a.box.x0
            || a.box.y1 <= b.box.y0 || b.box.y1 <= a.box.y0;
          expect(apart).toBe(true);
        }));
        for (const n of names) for (const m of names) {
          const [x, y] = [m.px, m.py];
          const on = x + PIN_R > n.box.x0 && x - PIN_R < n.box.x1
            && y + PIN_R > n.box.y0 && y - PIN_R < n.box.y1;
          expect(on).toBe(false);
        }
      });
    }
  }
  it("is drawn at the size of its box, so type stays readable", () => {
    const svg = flatMapSvg({ w: 375, h: 375, lang: "en", pins: ["dubai"],
      arcs: [], labels: true });
    expect(svg).toContain('viewBox="0 0 375 375"');
    expect(svg).toContain("font:600 14px");
    expect(svg).toContain("width:100%;height:100%");
    expect(LABEL_PX).toBe(14);
  });
  it("sets the anchor against the text direction in Arabic", () => {
    const o = { w: 800, h: 520, pins: ["dubai", "abu-dhabi"],
      arcs: [], labels: true } as const;
    const ar = flatMapSvg({ ...o, lang: "ar" });
    const en = flatMapSvg({ ...o, lang: "en" });
    const anchors = (s: string) => [...s.matchAll(/text-anchor="(\w+)"/g)]
      .map((m) => m[1]);
    const flip = (a: string | undefined) => (a === "start" ? "end"
      : a === "end" ? "start" : a);
    expect(anchors(ar)).toEqual(anchors(en).map(flip));
    expect(anchors(ar).length).toBe(2);
  });
  it("keeps a name on its side when the pin is alone", () => {
    const [n] = placeLabels([{ id: "a", x: 200, y: 100, text: "Dubai" }],
      { size: 14, w: 400, h: 200, pinRadius: 6 });
    expect(n?.leader).toBe(false);
    expect(n?.anchor).toBe("middle");
    expect(n?.box.x1 as number - (n?.box.x0 as number))
      .toBeCloseTo(textWidth("Dubai", 14), 6);
  });
});
