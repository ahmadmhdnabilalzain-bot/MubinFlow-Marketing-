import { describe, expect, it } from "vitest";
import { cardPage } from "../src/card-page";
import { BAND_FLAT, artBody, cutOf, cutSvg } from "../src/card-art";
import { framePosition } from "../src/card-parts";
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
          expect(r.heroBottom).toBeGreaterThan(flatY + 15); // crosses it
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

describe("the cut is one clean line or a clear shape, never a notch", () => {
  const path = (c: ReturnType<typeof cutOf>) =>
    /<path d="([^"]+)"/.exec(cutSvg(c))![1]!;
  it("is a straight line for a rectangle mark, with no step in it", () => {
    expect(cutOf(identity)).toBe("flat");
    expect(path("flat")).toMatch(/^M0 40V\d+H100V40Z$/);   // one horizontal
  });
  it("has no vertical riser mid-way in any cut", () => {
    for (const c of ["flat", "arc", "angle"] as const) {
      expect(path(c), c).not.toMatch(/H\d+V\d+H/);     // H..V..H is a step
    }
  });
  it("keeps the arc and the angle large enough to read as design", () => {
    expect(path("angle")).toContain("L100 4");           // 20 of 40 high
    expect(path("arc")).toContain("C35 -6 85 -6");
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

// playwright is loaded with require, so its page has no types here
async function withPage(html: string, width: number,
  fn: (page: any) => Promise<any>): Promise<any> {
  const { createRequire } = await import("node:module");
  const { chromium } = createRequire(import.meta.url)("playwright");
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width, height: 844 } });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setContent(html);
  const r = await fn(page);
  await b.close();
  return r;
}

describe("the large mark is whole, in its true colour, on the band", () => {
  it("paints the primary parts with the page's primary, light and dark",
    async () => {
      for (const [name, id, sheet] of kits) {
        const e = viewOf(sheet, "en");
        const html = cardPage(id, e, e, undefined, 0, "portrait");
        for (const scheme of ["light", "dark"] as const) {
          const r = await withPage(html, 390, async (p) => {
            await p.emulateMedia({ reducedMotion: "reduce",
              colorScheme: scheme });
            return p.evaluate(() => {
              const probe = document.createElement("i");
              probe.style.background = "var(--c1)";
              document.body.append(probe);
              const want = getComputedStyle(probe).backgroundColor;
              const mine = [...document.querySelectorAll("#hero *")]
                .map((x) => getComputedStyle(x).fill)
                .filter((f) => f === want);
              const hero = document.querySelector("#hero")!
                .getBoundingClientRect();
              const band = document.querySelector(".band-art")!
                .getBoundingClientRect();
              return { n: mine.length, hw: hero.width, bw: band.width,
                top: hero.top - band.top, bottom: band.bottom - hero.bottom };
            });
          });
          expect(r.n, `${name} ${scheme}`).toBeGreaterThanOrEqual(1);
          expect(r.hw / r.bw, name).toBeLessThan(0.45);   // a mark, not a slab
          expect(r.top, name).toBeGreaterThanOrEqual(0);    // whole in height
        }
      }
    }, 240_000);
  it("emits the primary shapes with the page variable, not a hex", () => {
    const h = artBody(identity, 430, 168, false);
    expect(h).toMatch(
      /<rect x="10" y="10" width="80" height="80" style="fill:var\(--c1\)"/);
  });
});

describe("the repeat is quiet and clear of the logo", () => {
  it("is at half the earlier strength, with a hole for the logo pill", () => {
    const e = viewOf(clinicShot, "en");
    const h = cardPage(clinicIdentity, e, e, undefined, 0, "portrait");
    expect(h).toContain('<g opacity=".05">');
    expect(h).toMatch(
      /<path id="repeat" fill-rule="evenodd"[^>]*d="M0 0H430V168H0Z M/);
  });
  for (const width of [390, 340]) {
    it(`keeps every repeat point 16 px from the pill at ${width} px`,
      async () => {
        for (const [name, id, sheet] of kits) {
          for (const lang of ["en", "ar"] as const) {
            const e = viewOf(sheet, "en"), v = viewOf(sheet, lang);
            const html = cardPage(id, v, e, viewOf(sheet, "ar"), 0,
              "portrait");
            const hits = await withPage(html, width, (p) => p.evaluate(() => {
              const r = document.querySelector(".logo")!
                .getBoundingClientRect();
              const bad: string[] = [];
              let seen = 0;     // the repeat answers hits somewhere
              for (let x = 0; x < innerWidth; x += 10) {
                if (document.elementFromPoint(x, 4)?.id === "repeat") seen++;
              }
              if (seen === 0) bad.push("the repeat is never hit");
              for (let x = r.left - 16; x <= r.right + 16; x += 6) {
                for (let y = r.top - 16; y <= r.bottom + 16; y += 6) {
                  if (x < 0 || y < 0 || x > innerWidth) continue;
                  const el = document.elementFromPoint(x, y);
                  if (el && el.id === "repeat") bad.push(`${x},${y}`);
                }
              }
              return bad;
            }));
            expect(hits, `${name} ${lang} ${width}`).toEqual([]);
          }
        }
      }, 180_000);
  }
});

describe("the portrait is framed on the face", () => {
  it("puts the eyes in the upper third of the visible picture, face whole",
    async () => {
      for (const [name, id, sheet] of kits) {
        const e = viewOf(sheet, "en");
        const face = e.people[0]!.photoFace!;
        const html = cardPage(id, e, e, undefined, 0, "portrait");
        const r = await withPage(html, 390, (p) => p.evaluate(() => {
          const img = document.querySelector("img.big") as HTMLImageElement;
          const box = img.getBoundingClientRect();
          const band = document.querySelector(".band-art")!
            .getBoundingClientRect();
          const pos = parseFloat(getComputedStyle(img).objectPosition
            .split(" ")[1]!) / 100;
          const shownH = box.width * img.naturalHeight / img.naturalWidth;
          return { top: box.top, h: box.height, shownH, pos,
            bandBottom: band.bottom };
        }));
        const offset = r.pos * (r.shownH - r.h);
        const at = (f: number) => r.top + f * r.shownH - offset;
        const eyes = at(face.y + 0.4 * face.h);
        const visTop = r.bandBottom, visH = r.top + r.h - visTop;
        expect(at(face.y), name).toBeGreaterThanOrEqual(visTop);   // not hidden
        expect(at(face.y + face.h), name).toBeLessThanOrEqual(r.top + r.h);
        // eyes in the upper third
        expect(eyes, name).toBeLessThanOrEqual(visTop + visH / 3);
      }
    }, 120_000);
  it("derives the position from the stored face and clamps it", () => {
    expect(framePosition(undefined)).toBe(14);
    expect(framePosition({ y: 0.0, h: 0.2 })).toBe(0);
    expect(framePosition({ y: 0.9, h: 0.2 })).toBe(100);
    expect(framePosition({ y: 0.275, h: 0.2 })).toBeGreaterThan(10);
  });
});

describe("the first screen holds name, role and main action", () => {
  for (const [w, h] of [[390, 844], [360, 740]] as const) {
    it(`fits ${w}x${h}, every portrait kit, en and ar, light and dark`,
      async () => {
        const { createRequire } = await import("node:module");
        const { chromium } = createRequire(import.meta.url)("playwright");
        const b = await chromium.launch();
        const bad: string[] = [];
        for (const [name, id, sheet] of kits) {
          for (const lang of ["en", "ar"] as const) {
            const e = viewOf(sheet, "en"), v = viewOf(sheet, lang);
            const html = cardPage(id, v, e, viewOf(sheet, "ar"), 0,
              "portrait");
            for (const scheme of ["light", "dark"] as const) {
              const page = await b.newPage({ viewport: { width: w,
                height: h } });
              await page.emulateMedia({ reducedMotion: "reduce",
                colorScheme: scheme });
              await page.setContent(html);
              const r = await page.evaluate(() => {
                const y = (s: string) => document.querySelector(s)!
                  .getBoundingClientRect().bottom;
                return { name: y(".dn"), role: y(".role"), feat: y(".feat"),
                  saveTop: document.querySelector(".save")!
                    .getBoundingClientRect().top };
              });
              const tag = `${name} ${lang} ${scheme} ${w}x${h}`;
              if (r.name > h) bad.push(`${tag}: name ends ${r.name}`);
              if (r.role > h) bad.push(`${tag}: role ends ${r.role}`);
              // the main action must be whole and clear of the save bar
              if (r.feat > r.saveTop) bad.push(`${tag}: action ends ` +
                `${Math.round(r.feat)}, bar starts ${Math.round(r.saveTop)}`);
              await page.close();
            }
          }
        }
        await b.close();
        expect(bad).toEqual([]);
      }, 300_000);
  }
});

