// Trend-native posts: a caption over a picture and a reaction grid.
// The words fit in English and Arabic, stay inside the feed crop, the
// picture tag rule (4og) holds, and a real person is never named.
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { linesAt } from "../src/fit";
import { chromiumReady, launch } from "../src/render";
import { tagPicture } from "../src/tag";
import { FEED_CROP, TREND_LIMITS, auditHtml, realNameIn, renderTrend,
  trendPageOf, type TrendInput } from "../src/trend";
import { BRAND, photo, tmp } from "./kit";

let b: Browser;
beforeAll(async () => { if (chromiumReady()) b = await launch(); });
afterAll(async () => { await b?.close(); });
const itB = chromiumReady() ? it : it.skip;

const EN70 = "Me explaining to the waiter that one glass is never enough";
const AR70 = "أنا أشرح للنادل أن كوباً واحداً من الشاي لا يكفي أبداً أبداً";
const post = (o: Partial<TrendInput> = {}): TrendInput => ({
  format: "caption", shape: "4:5", lang: "en", brand: BRAND,
  caption: "Me when the karak arrives", ...o });
const grid = (lang: "en" | "ar", o: Partial<TrendInput> = {}): TrendInput =>
  post({ format: "grid", lang, caption: lang === "en"
    ? "Your week, in four teas" : "أسبوعك في أربعة أكواب",
  cells: (lang === "en" ? ["Monday", "Midweek slump", "Friday", "Weekend"]
    : ["الاثنين", "منتصف الأسبوع", "الجمعة", "نهاية الأسبوع"])
    .map((label) => ({ label })), ...o });

describe("caption fit, English and Arabic", () => {
  it("sets the longest caption in at most three lines", () => {
    for (const [lang, c] of [["en", EN70], ["ar", AR70]] as const) {
      expect(c.length, lang).toBeLessThanOrEqual(TREND_LIMITS.caption);
      for (const shape of ["1:1", "4:5"] as const) {
        const html = trendPageOf(post({ lang, shape, caption: c }));
        const hs = Number(/--hs:(\d+)px/.exec(html)?.[1]);
        const inset = Math.max(FEED_CROP[shape].l + 24, 48);
        expect(hs, `${lang} ${shape}`).toBeGreaterThanOrEqual(46);
        expect(linesAt(c, hs, 1080 - 2 * inset, lang), `${lang} ${shape}`)
          .toBeLessThanOrEqual(3);
      }
    }
  });
  it("refuses a caption over the limit or in the wrong language", () => {
    expect(() => trendPageOf(post({ caption: "x".repeat(71) })))
      .toThrow(/limit is 70/);
    expect(() => trendPageOf(post({ caption: AR70 }))).toThrow(/English/);
    expect(() => trendPageOf(post({ lang: "ar" }))).toThrow(/Arabic/);
  });
  it("sets Arabic right to left with Arabic digits", () => {
    const html = trendPageOf(post({ lang: "ar", caption: "٣ أكواب في ٥ دقائق",
      reply: "الحساب ٤٩ درهم" }));
    expect(html).toContain('dir="rtl"');
    expect(html).not.toMatch(/[0-9] ?د/);
  });
  itB("renders with nothing spilling or leaving the crop", async () => {
    const dir = tmp("trend-fit");
    for (const lang of ["en", "ar"] as const) {
      for (const shape of ["1:1", "4:5"] as const) {
        const caption = lang === "en" ? EN70 : AR70;
        const reply = lang === "en" ? "One more glass, then home"
          : "كوب واحد آخر ثم نذهب";
        const jobs = [post({ lang, shape, caption, reply }),
          grid(lang, { shape })];
        for (const [i, j] of jobs.entries()) {
          const r = await renderTrend(j, path.join(dir,
            `${lang}-${shape.replace(":", "x")}-${i}.png`), b);
          expect(r.overflow, `${lang} ${shape} ${j.format}`).toEqual([]);
          expect([r.width, r.height]).toEqual([1080,
            shape === "1:1" ? 1080 : 1350]);
        }
      }
    }
  });
});

describe("the feed crop", () => {
  it("is the 3:4 centre cut of each feed shape", () => {
    expect(FEED_CROP["1:1"]).toEqual({ l: 135, r: 945 });
    expect(FEED_CROP["4:5"].l).toBeGreaterThanOrEqual(33);
    for (const c of Object.values(FEED_CROP)) {
      expect(c.l + c.r).toBe(1080);
    }
  });
  it("refuses a story or landscape shape", () => {
    for (const shape of ["9:16", "1.91:1"]) {
      expect(() => trendPageOf(post({ shape: shape as "1:1" })))
        .toThrow(/not a feed shape/);
    }
  });
  itB("the audit catches a word placed outside the crop", async () => {
    const bad = `<body style="margin:0"><div class="s"><p style="position:`
      + `absolute;left:10px;top:200px;font:40px sans-serif">Outside</p>`
      + `</div></body>`;
    expect(await auditHtml(bad, "1:1")).toContain("p leaves the feed crop");
  });
});

describe("the picture tag rule (4og)", () => {
  it("refuses an untagged or wrongly tagged picture", () => {
    const f = photo(tmp("trend-tag"));
    const o = { business: "Majlis Tea House" };
    expect(() => trendPageOf(post({ ...o, photo: f })))
      .toThrow(/no business tag/);
    tagPicture(f, "A Dental Clinic");
    expect(() => trendPageOf(post({ ...o, photo: f })))
      .toThrow(/was made for A Dental Clinic/);
    expect(() => trendPageOf(grid("en", { ...o, cells:
      ["a", "b", "c", "d"].map((label) => ({ label, photo: f })) })))
      .toThrow(/was made for A Dental Clinic/);
  });
  it("accepts a picture tagged for the business, in both formats", () => {
    const f = photo(tmp("trend-tag-ok"));
    tagPicture(f, "Majlis Tea House");
    const o = { business: "Majlis Tea House" };
    expect(trendPageOf(post({ ...o, photo: f }))).toContain("base64,");
    const cells = ["Mon", "Tue", "Wed", "Thu"].map((label) =>
      ({ label, photo: f }));
    expect(trendPageOf(grid("en", { ...o, cells }))).toContain("base64,");
  });
  it("lets a grid cell be refused on its own", () => {
    const dir = tmp("trend-tag-cell");
    const ok = photo(dir); tagPicture(ok, "Majlis Tea House");
    const cells = [{ label: "One", photo: ok }, { label: "Two" },
      { label: "Three" }, { label: "Four", photo: path.join(dir, "no.png") }];
    expect(() => trendPageOf(grid("en", { cells,
      business: "Majlis Tea House" }))).toThrow();
  });
});

describe("no real person is named", () => {
  it("refuses a name, a title, a handle and a listed name", () => {
    const bad = ["Mohammed Rahman when the karak arrives",
      "Sheikh of the sweet tooth", "tag @someone who needs this",
      "Ahmed after one glass"];
    for (const c of bad) {
      expect(() => trendPageOf(post({ caption: c, avoidNames: ["Ahmed"] })),
        c).toThrow(/names a real person/);
    }
    expect(() => trendPageOf(post({ lang: "ar",
      caption: "الشيخ بعد كوب شاي" }))).toThrow(/names a real person/);
  });
  it("checks the reply and every label too", () => {
    expect(() => trendPageOf(post({ reply: "Dr Sara agrees" })))
      .toThrow(/reply names a real person/);
    const cells = ["Mon", "Tue", "Ali Hassan", "Thu"].map((label) =>
      ({ label }));
    expect(() => trendPageOf(grid("en", { cells })))
      .toThrow(/label 3 names a real person/);
  });
  it("lets a brand, a place, plain words and Title Case through", () => {
    for (const c of ["Majlis Tea House is open late",
      "Afternoon Tea Time In Al Barsha", "me when the mint arrives"]) {
      expect(realNameIn(c, { brand: BRAND, allowNames: ["Al Barsha"] }), c)
        .toBeNull();
    }
    expect(realNameIn("meet Al Barsha Nights", { brand: BRAND }))
      .toContain("Al Barsha");
    expect(realNameIn("meet Al Barsha Nights", { brand: BRAND,
      allowNames: ["Al Barsha Nights"] })).toBeNull();
    expect(realNameIn("thanks @majlis.tea", { brand: BRAND })).toBeNull();
  });
});

describe("the reaction grid", () => {
  it("needs four cells with a short label each", () => {
    expect(() => trendPageOf(grid("en", { cells: [{ label: "a" }] })))
      .toThrow(/exactly four/);
    const cells = ["a", "b", "c", "x".repeat(25)].map((label) => ({ label }));
    expect(() => trendPageOf(grid("en", { cells }))).toThrow(/label 4/);
  });
  it("draws four cells and keeps a label's braces inert", () => {
    const cells = ["{headline}", "b", "c", "d"].map((label) => ({ label }));
    const html = trendPageOf(grid("en", { cells }));
    expect(html.match(/class="cell"/g)).toHaveLength(4);
    expect(html).toContain("&#123;headline&#125;");
  });
});
