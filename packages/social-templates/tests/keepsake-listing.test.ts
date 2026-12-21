// The keepsake card and the listing strip (cap-map T12, T13): every role
// in English and Arabic, the longest copy the limits allow, the held rule,
// the four-cell row and the icons it needs.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe as d, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { FAMILIES, familiesOf, familyOf } from "../src/families";
import { HELD } from "../src/families/held";
import { ICONS } from "../src/icons";
import { pageOf } from "../src/page";
import { chromiumReady, launch, renderSlide } from "../src/render";
import { renderSet, slidesOf, type SetPlan } from "../src/set";
import { MARKETING_LIMITS, MARKETING_ROLES, MARKETING_SHAPES,
  type Lang, type MarketingRole, type SlideCopy } from "../src/types";
import { AR, BRAND, EN, input, photo, tmp } from "./kit";

let b: Browser;
beforeAll(async () => { if (chromiumReady()) b = await launch(); });
afterAll(async () => { await b?.close(); });
const describe = chromiumReady() ? d : d.skip;

const IDS = ["keepsake", "listing"] as const;
const shapeOf = (r: MarketingRole) => r === "story" ? "9:16" as const
  : "4:5" as const;
const CELLS_EN = "3 beds | 4 baths | 1,850 sq ft | 2 cars";
const CELLS_AR = "٣ غرف | ٤ حمامات | ١٨٥٠ قدم | ٢ مواقف";

/** The longest copy the limits allow, in each language. */
function longest(lang: Lang): SlideCopy {
  const w = lang === "en" ? "Marina" : "المرسى";
  const fill = (n: number) => Array.from({ length: n }, () => w).join(" ")
    .slice(0, n).trim();
  return { headline: fill(MARKETING_LIMITS.headline),
    kicker: fill(MARKETING_LIMITS.kicker), body: fill(MARKETING_LIMITS.body),
    cta: lang === "en" ? "+971 4 555 0100" : "+971 4 555 0100",
    stat: lang === "en" ? "AED 1.95M" : "١٫٩٥ مليون" };
}

const listCopy = (lang: Lang): SlideCopy => ({
  ...(lang === "en" ? EN : AR), kicker: lang === "en" ? "Just listed"
    : "معروض حديثا", stat: lang === "en" ? "AED 1.95M" : "١٫٩٥ مليون",
  body: lang === "en" ? CELLS_EN : CELLS_AR, cta: "+971 4 555 0100" });

describe("the new families, every role, both languages", () => {
  for (const id of IDS) for (const lang of ["en", "ar"] as const) {
    it(`${id} ${lang}: every role at the exact size, no spill`, async () => {
      const dir = tmp(`kl-${id}-${lang}`);
      const bad: string[] = [];
      for (const role of MARKETING_ROLES) {
        const shape = shapeOf(role);
        const r = await renderSlide(input({ family: id, role, shape, lang,
          copy: id === "listing" ? listCopy(lang)
            : lang === "en" ? EN : AR, index: role === "story" ? 2 : 1,
          photo: photo(dir) }), path.join(dir, `${role}.png`), b);
        if (r.overflow.length) bad.push(`${role}: ${r.overflow}`);
        const { w, h } = MARKETING_SHAPES[shape];
        expect([r.width, r.height], `${id}/${role}`).toEqual([w, h]);
      }
      expect(bad).toEqual([]);
    });

    it(`${id} ${lang}: the longest allowed copy does not spill`,
      async () => {
        const dir = tmp(`kl-long-${id}-${lang}`);
        const bad: string[] = [];
        for (const role of MARKETING_ROLES) {
          const r = await renderSlide(input({ family: id, role, lang,
            shape: shapeOf(role), copy: longest(lang), index: 2 }),
          path.join(dir, `${role}.png`), b);
          if (r.overflow.length) bad.push(`${role}: ${r.overflow}`);
        }
        expect(bad).toEqual([]);
      });
  }

  it("holds a 1:1 post and the story's three frames", async () => {
    const dir = tmp("kl-frames");
    for (const id of IDS) {
      const copy = id === "listing" ? listCopy("en") : EN;
      const sq = await renderSlide(input({ family: id, shape: "1:1",
        copy }), path.join(dir, `${id}-sq.png`), b);
      expect(sq.overflow, `${id} 1:1`).toEqual([]);
      for (const index of [1, 2, 3]) {
        const r = await renderSlide(input({ family: id, role: "story",
          shape: "9:16", index, copy }), path.join(dir, `${id}-${index}.png`),
        b);
        expect(r.overflow, `${id} frame ${index}`).toEqual([]);
      }
    }
  });
});

describe("the listing's four-cell row", () => {
  const cells = async (body: string, lang: Lang = "en") => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
    await p.setContent(pageOf(input({ family: "listing", lang,
      copy: { ...listCopy(lang), body } })), { waitUntil: "load" });
    const n = await p.evaluate(() => [
      document.querySelectorAll(".cell").length,
      document.querySelectorAll(".cell svg").length]);
    await p.close();
    return n;
  };
  it("draws a cell with an icon for each of four values", async () => {
    expect(await cells(CELLS_EN)).toEqual([4, 4]);
    expect(await cells(CELLS_AR, "ar")).toEqual([4, 4]);
  });
  it("keeps prose split by a dot as prose (follow-ups 3a)", async () => {
    const prose = "A bright corner villa with a private garden \u00B7 "
      + "walking distance to the beach and the marina";
    expect((await cells(prose))[0]).toBe(0);
    expect(pageOf(input({ family: "listing", copy: { ...listCopy("en"),
      body: prose } }))).toContain("walking distance to the beach");
  });
  it("shows plain text when the body is not a row of values", async () => {
    const plain = "A corner villa with a garden.";
    expect((await cells(plain))[0]).toBe(0);
    expect(pageOf(input({ family: "listing", copy: { ...listCopy("en"),
      body: plain } }))).toContain(plain);
  });
});

describe("both families as a post, a carousel and a story", () => {
  const plan = (id: string, kind: SetPlan["kind"], n: number): SetPlan => ({
    kind, shape: kind === "story" ? "9:16" : "4:5", lang: "en",
    brand: BRAND, family: id, proof: true,
    slides: Array.from({ length: n }, () => ({ copy: id === "listing"
      ? listCopy("en") : EN })) });
  for (const id of IDS) for (const [kind, n] of [["post", 1],
    ["carousel", 4], ["story", 3]] as const) {
    it(`${id} ${kind}`, async () => {
      const out = await renderSet(plan(id, kind, n), tmp(`kl-${id}-${kind}`),
        { browser: b });
      expect(out.length).toBe(n);
      expect(out.every((r) => r.overflow.length === 0)).toBe(true);
    });
  }
  it("plans the same roles as every other family", () => {
    expect(slidesOf(plan("keepsake", "carousel", 4)).map((s) => s.role))
      .toEqual(["cover", "inner", "inner", "closing"]);
  });
});

d("registration and the held rule (4nt)", () => {
  it("registers both, in the sectors the map names", () => {
    expect(FAMILIES.find((f) => f.id === "keepsake")?.sector)
      .toBe("retail");
    expect(FAMILIES.find((f) => f.id === "listing")?.sector)
      .toBe("property");
  });
  it("holds both until they pass the social floor", () => {
    for (const id of IDS) {
      expect(HELD[id], id).toMatch(/not yet judged/);
      expect(() => familyOf(id), id).toThrow(/is held/);
      expect(familyOf(id, true).id).toBe(id);
      expect(familiesOf(familyOf(id, true).sector).map((f) => f.id))
        .not.toContain(id);
    }
  });
  it("has the eight new icons, and the listing uses four", () => {
    for (const k of ["bed", "bath", "area", "car", "key", "clock", "tag",
      "web"]) expect(ICONS[k], k).toContain("<svg");
    const html = pageOf(input({ family: "listing", copy: listCopy("en") }));
    for (const k of ["bed", "bath", "area", "car"]) {
      expect(html).toContain(ICONS[k]!);
    }
  });
  it("draws the badge, the price and both contact chips", () => {
    const html = pageOf(input({ family: "listing", copy: listCopy("en") }));
    for (const s of ["Just listed", "AED 1.95M", "+971 4 555 0100",
      "@majlis.tea", ICONS.phone!, ICONS.web!]) expect(html).toContain(s);
  });
  it("keeps the picture-tag rule (4og) on both", () => {
    const dir = tmp("kl-tag");
    for (const id of IDS) {
      expect(() => pageOf(input({ family: id, photo: photo(dir),
        business: "Majlis Tea House" })), id).toThrow();
    }
  });
  it("keeps the source lines at 80 characters or fewer", () => {
    for (const f of ["keepsake", "listing"]) {
      const src = fs.readFileSync(path.resolve(import.meta.dirname,
        `../src/families/${f}.ts`), "utf8");
      for (const l of src.split("\n")) expect(l.length).toBeLessThanOrEqual(80);
    }
  });
});
