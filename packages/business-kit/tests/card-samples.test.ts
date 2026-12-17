import { describe, expect, it } from "vitest";
import { cardPage, layoutFor } from "../src/card-page";
import { cardPageCheck } from "../src/card-check";
import { viewOf } from "../src/gate";
import { identity } from "./fixtures";
import { cafeIdentity, cafeShot, clinicIdentity, clinicShot,
  contractingShot } from "./fixtures-more";

const samples = [["contracting", identity, contractingShot],
  ["clinic", clinicIdentity, clinicShot], ["cafe", cafeIdentity, cafeShot]
] as const;
const PLACEHOLDER = /service (one|two|three)|الخدمة (الأولى|الثانية|الثالثة)/i;
const ok = (h: string, l = "en") => cardPageCheck("x", h, l, []).ok;

describe("the samples read as real, made-up businesses", () => {
  it("has no placeholder copy and no 'Example' in a person's name", () => {
    for (const [n, , s] of samples) {
      const text = JSON.stringify([s.services, s.about, s.people,
        s.legalName, s.tradeName, s.hours]);
      expect(text, n).not.toMatch(PLACEHOLDER);
      for (const p of s.people) {
        expect(p.name.en, n).not.toMatch(/example/i);
        expect(p.name.ar ?? "", n).not.toMatch(/المثال/);
      }
    }
  });
  it("has three real services per sample, in both languages", () => {
    for (const [n, , s] of samples) {
      expect(s.services.length, n).toBeGreaterThanOrEqual(3);
      for (const x of s.services) expect(x.ar, n).toBeTruthy();
    }
  });
});

describe("two layouts, chosen per client", () => {
  const [, cid, cs] = samples[1];
  const v = viewOf(cs, "en");
  it("is portrait-led for a people-first sector with a portrait", () => {
    expect(layoutFor(v, 0)).toBe("portrait");
    expect(layoutFor(viewOf(cafeShot, "en"), 0)).toBe("cover");
    expect(layoutFor(viewOf(contractingShot, "en"), 0)).toBe("cover");
  });
  it("draws a large portrait under a brand band, logo in the band", () => {
    const h = cardPage(cid, v, v, undefined, 0, "portrait");
    expect(h).toContain('<header class="hero"><div class="bandw">');
    expect(h).toMatch(
      /<div class="bandw"><svg class="band-art"[\s\S]*?<div class="logo">/);
    expect(h).toContain('<img class="big" src="data:image/jpeg');
    expect(h).toContain(clinicShot.people[0]!.photoLarge);
    expect(h).not.toContain('class="ph"');
    expect(h).toContain('class="cen pl"');
    expect(ok(h)).toBe(true);
  });
  it("draws the cover-led page, with the portrait in a circle", () => {
    const h = cardPage(cid, v, v, undefined, 0, "cover");
    expect(h).toContain('<header class="cover">');
    expect(h).toContain('<img class="ph" src="data:image/jpeg');
    expect(h).not.toContain('class="big"');
    expect(ok(h)).toBe(true);
  });
  it("falls back to the cover when a portrait page has no portrait", () => {
    const w = viewOf(sheetNoPhoto(), "en");
    const h = cardPage(cid, w, w, undefined, 0, "portrait");
    expect(h).toContain('<header class="cover">');
    expect(h).toContain('class="ph mono"');
  });
  it("fails when a portrait page also has a circle portrait", () => {
    const h = cardPage(cid, v, v, undefined, 0, "portrait");
    const bad = h.replace('<section class="who">', '<section class="who">' +
      '<div class="ph mono" role="img" aria-label="x">X</div>');
    expect(ok(bad)).toBe(false);
  });
});

function sheetNoPhoto() {
  const { photo: _a, photoLarge: _b, ...rest } = clinicShot.people[0]!;
  return { ...clinicShot, people: [rest] };
}

describe("type: regular for reading, bold for the name", () => {
  const h = cardPage(identity, viewOf(contractingShot, "en"),
    viewOf(contractingShot, "en"), undefined, 0);
  it("embeds a variable face and sets body text at regular weight", () => {
    expect(h).toContain("font-weight:100 900");
    expect(h).toMatch(/body\{margin:0;[^}]*font-weight:400/);
    expect(h).not.toMatch(/body\{[^}]*font-weight:[6-9]00/);
    expect(h).toMatch(/\.tag\{[^}]*\}/);
  });
  it("fails when all text is bold", () => {
    expect(ok(h.replace("font-weight:400;", "font-weight:700;"))).toBe(false);
  });
});

describe("rtl: the cut under the cover is mirrored", () => {
  it("flips the cut and the band edge on Arabic pages", () => {
    const v = viewOf(contractingShot, "ar"), e = viewOf(contractingShot, "en");
    const h = cardPage(identity, v, e, v, 0);
    expect(h).toContain("[dir=rtl] .cut{transform:scaleX(-1)}");
    const p = cardPage(clinicIdentity, viewOf(clinicShot, "ar"),
      viewOf(clinicShot, "en"), viewOf(clinicShot, "ar"), 0, "portrait");
    expect(p).toContain('transform="translate(430 168) scale(-4.3 -1.2)"');
    expect(cardPage(clinicIdentity, viewOf(clinicShot, "en"),
      viewOf(clinicShot, "en"), undefined, 0, "portrait"))
      .toContain('transform="translate(0 168) scale(4.3 -1.2)"');
  });
  it("renders mirrored in Chromium, and fills the frame to the bottom",
    async () => {
      const { createRequire } = await import("node:module");
      const { chromium } = createRequire(import.meta.url)("playwright");
      const b = await chromium.launch();
      const get = async (lang: "en" | "ar") => {
        const e = viewOf(contractingShot, "en");
        const v = viewOf(contractingShot, lang);
        const page = await b.newPage({ viewport: { width: 390,
          height: 844 } });
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setContent(cardPage(identity, v, e,
          viewOf(contractingShot, "ar"), 0));
        const doc = await page.evaluate(() =>
          document.documentElement.scrollHeight);
        await page.setViewportSize({ width: 390, height: doc });
        const r = await page.evaluate(() => ({
          m: getComputedStyle(document.querySelector(".cut")!).transform,
          bar: document.querySelector(".bar")!.getBoundingClientRect()
            .bottom, doc: document.documentElement.scrollHeight,
          vh: innerHeight }));
        await page.close();
        return r;
      };
      const a = await get("ar"), e = await get("en");
      await b.close();
      expect(a.m).toBe("matrix(-1, 0, 0, 1, 0, 0)");
      expect(e.m).toBe("none");
      for (const r of [a, e]) {
        expect(Math.round(r.bar)).toBe(Math.max(r.doc, r.vh));
      }
    }, 60_000);
});

describe("page weight", () => {
  it("stays under 400 KB in English and 550 KB in Arabic, with pictures",
    () => {
      for (const [n, id, s] of samples) {
        const e = viewOf(s, "en"), a = viewOf(s, "ar");
        const en = Buffer.byteLength(cardPage(id, e, e, a, 0));
        const ar = Buffer.byteLength(cardPage(id, a, e, a, 0));
        expect(en, `${n} en`).toBeLessThan(400_000);
        expect(ar, `${n} ar`).toBeLessThan(550_000);
      }
    });
});
