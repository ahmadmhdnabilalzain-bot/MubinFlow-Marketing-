import { describe, expect, it } from "vitest";
import { cardPage } from "../src/card-page";
import { BAND_FLAT, STEP_RISER, artBody, cutOf } from "../src/card-art";
import { viewOf } from "../src/gate";
import { identity } from "./fixtures";
import { cafeIdentity, cafeShot, clinicIdentity, clinicShot,
  contractingShot } from "./fixtures-more";

const kits = [["contracting", identity, contractingShot],
  ["clinic", clinicIdentity, clinicShot], ["cafe", cafeIdentity, cafeShot]
] as const;

async function inChromium<T>(html: string, fn: () => T): Promise<T> {
  const { createRequire } = await import("node:module");
  const { chromium } = createRequire(import.meta.url)("playwright");
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setContent(html);
  const r = await page.evaluate(fn);
  await b.close();
  return r as T;
}

const bandProbe = () => {
  const svg = document.querySelector(".band-art")!;
  const box = svg.getBoundingClientRect();
  const wrap = document.querySelector(".bandw")!.getBoundingClientRect();
  const shapes = [...svg.querySelectorAll("g[clip-path] circle, " +
    "g[clip-path] rect, g[clip-path] polygon, g[clip-path] path")]
    .filter((e) => !e.closest("pattern"));
  const clipped = [...svg.querySelectorAll("*")].filter((e) =>
    e.hasAttribute("clip-path") || e.hasAttribute("mask") ||
    (e.tagName.toLowerCase() === "svg" && e !== svg));
  const hero = svg.querySelector("#hero")!.getBoundingClientRect();
  const under = shapes.every((e) => e.closest("g[clip-path]") ===
    svg.querySelector("g[clip-path]"));
  return { box: [box.left, box.top, box.width, box.height],
    wrap: [wrap.left, wrap.top, wrap.width, wrap.height],
    nShapes: shapes.length, nClip: clipped.length, under,
    heroTop: hero.top - box.top, heroBottom: hero.bottom - box.top,
    heroLeft: hero.left, heroRight: hero.right, scale: box.height / 168 };
};

describe("brand band: the device runs to the band's own edge", () => {
  for (const [name, id, sheet] of kits) {
    for (const lang of ["en", "ar"] as const) {
      it(`${name} ${lang}: one clip, the band's outline, nothing else`,
        async () => {
          const e = viewOf(sheet, "en"), v = viewOf(sheet, lang);
          const html = cardPage(id, v, e, viewOf(sheet, "ar"), 0,
            "portrait");
          const r = await inChromium(html, bandProbe);
          expect(r.box[0]).toBe(r.wrap[0]);    // the svg is the band's box
          expect(r.box[1]).toBe(r.wrap[1]);
          expect(r.box[2]).toBe(r.wrap[2]);
          expect(r.box[2]).toBe(390);
          expect(r.nShapes).toBeGreaterThanOrEqual(6);
          expect(r.nClip).toBe(1);               // only the band's outline
          expect(r.under).toBe(true);            // every shape sits under it
          const flatY = BAND_FLAT * r.scale;
          expect(r.heroTop).toBeLessThan(flatY - 20);
          expect(r.heroBottom).toBeGreaterThan(flatY + 20); // crosses it
          if (lang === "en") expect(r.heroRight).toBeGreaterThan(390);
          else expect(r.heroLeft).toBeLessThan(0);
        }, 60_000);
    }
  }
});

describe("the device is the client's own mark, one rhythm, two motifs", () => {
  it("repeats the mark, crops one large, orbits one small", () => {
    const a = artBody(clinicIdentity, 430, 168, false);
    expect(a.match(/<pattern id="mk"/g)).toHaveLength(1);
    expect(a.match(/<g id="hero"/g)).toHaveLength(1);
    expect(a.match(/<circle [^>]*fill="none"/g)).toHaveLength(2);  // rings
    // the mark's own two shapes appear in the pattern (2 cells), the hero
    // and the satellite: 4 copies of each shape
    expect(a.match(/<circle cx="50" cy="50" r="40"/g)).toHaveLength(4);
    expect(a).not.toMatch(/rotate\(/);                   // no scatter
  });
  it("uses the other kits' own shapes, and mirrors by position only", () => {
    expect(artBody(cafeIdentity, 430, 168, false))
      .toContain("<polygon points=\"50,6 94,50 50,94 6,50\"");
    const ltr = artBody(identity, 430, 168, false);
    const rtl = artBody(identity, 430, 168, true);
    expect(rtl).not.toBe(ltr);
    expect(rtl).not.toMatch(/scale\(-/);   // the mark itself is never flipped
  });
});

describe("the cut is a clear, deliberate shape", () => {
  it("has a step riser of at least 18 px wherever it is used", () => {
    expect(cutOf(identity)).toBe("step");
    expect(46 * STEP_RISER).toBeGreaterThanOrEqual(18);       // cover
    expect(84 * STEP_RISER).toBeGreaterThanOrEqual(30);       // portrait
    expect((168 - BAND_FLAT) * STEP_RISER * (390 / 430))      // band edge
      .toBeGreaterThanOrEqual(18);
  });
});

describe("the large portrait is sharp and light", () => {
  it("is served at 2x of its display size and under 100 KB", async () => {
    const e = viewOf(clinicShot, "en");
    const html = cardPage(clinicIdentity, e, e, undefined, 0, "portrait");
    const r = await inChromium(html, () => {
      const i = document.querySelector("img.big") as HTMLImageElement;
      return { nat: i.naturalWidth, shown: i.clientWidth,
        ratio: i.naturalHeight / i.naturalWidth };
    });
    expect(r.shown).toBe(390);
    expect(r.nat).toBeGreaterThanOrEqual(2 * r.shown);
    expect(r.ratio).toBeCloseTo(4 / 3, 2);          // a 3:4 portrait
    for (const [, , s] of kits) {
      const big = s.people[0]!.photoLarge!;
      expect(Buffer.byteLength(big)).toBeLessThan(100_000);
    }
  }, 60_000);
});

describe("hyphens keep their natural width", () => {
  it("sets tabular figures on numbers only, not on running text", async () => {
    const e = viewOf(contractingShot, "en");
    const html = cardPage(identity, e, e, undefined, 0);
    const r = await inChromium(html, () => ({
      body: getComputedStyle(document.body).fontVariantNumeric,
      tag: getComputedStyle(document.querySelector(".tag")!)
        .fontVariantNumeric,
      num: getComputedStyle(document.querySelector("bdi")!)
        .fontVariantNumeric }));
    expect(r.body).toBe("normal");
    expect(r.tag).toBe("normal");
    expect(r.num).toBe("tabular-nums");
  }, 60_000);
});
