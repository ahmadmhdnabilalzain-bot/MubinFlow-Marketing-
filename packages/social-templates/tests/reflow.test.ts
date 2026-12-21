// Reflow: one post into every network size. The sizes are held to the
// delivery profiles, the words never spill (also at the copy limits, in
// both languages), the crop keeps the focal point, and every file is
// measured against the profile of the place it goes.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe as d, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { PROFILES, checkFile, measureFile }
  from "../../delivery-profiles/src/index";
import { REFLOW_PLACEMENTS, REFLOW_SHAPES, reflowPage, reflowSet,
  reflowSlide, slug, type ReflowShape } from "../src/reflow";
import { chromiumReady, launch } from "../src/render";
import { tagPicture } from "../src/tag";
import { MARKETING_LIMITS, MARKETING_SHAPES, type SlideCopy }
  from "../src/types";
import { AR, BRAND, EN, PALE, photo, tmp } from "./kit";

const ALL = Object.keys(REFLOW_SHAPES) as ReflowShape[];
const EXTRA = ALL.filter((s) => !(s in MARKETING_SHAPES));

/** Copy at every limit: the worst a layout is asked to hold. */
const FULL_EN: SlideCopy = {
  headline: "Slow afternoon tea with brass pots, fresh mint and warm dates",
  kicker: "Now open in Al Barsha, Dubai",
  body: "Brass pots, fresh mint and warm dates, served from noon until "
    + "late. Come for one glass and stay for the second pot.",
  cta: "Book a table today", stat: "AED 49" };
const FULL_AR: SlideCopy = {
  headline: "شاي العصر البطيء مع الإبريق النحاسي والنعناع الطازج والتمر",
  kicker: "افتتحنا في البرشاء، دبي",
  body: "إبريق نحاسي ونعناع طازج وتمر دافئ، من الظهر حتى وقت متأخر. "
    + "تعال لكوب واحد وابقَ للإبريق الثاني.",
  cta: "احجز طاولتك اليوم", stat: "٤٩ درهم" };

  d("the shapes", () => {
    it("the full copy sits within the limits", () => {
      for (const c of [FULL_EN, FULL_AR]) {
        for (const k of Object.keys(MARKETING_LIMITS) as
          (keyof typeof MARKETING_LIMITS)[]) {
          expect((c[k] ?? "").length).toBeLessThanOrEqual(
            MARKETING_LIMITS[k]);
        }
      }
    });

    it("the four extra shapes are the ones the networks need", () => {
      expect(EXTRA.sort()).toEqual(["1.91:1", "16:9", "2:3", "4:3"]);
    });

    it("each shape's size equals the profile it is taken from", () => {
      for (const s of ALL) {
        const { w, h, profiles } = REFLOW_SHAPES[s];
        expect(profiles.length).toBeGreaterThan(0);
        for (const id of profiles) {
          const p = PROFILES.find((x) => x.id === id);
          expect(p, `profile ${id}`).toBeDefined();
          const dv = p!.pixels?.deliver;
          // A profile that states a size to deliver fixes ours, when
          // the shapes are the same; one that states none accepts it.
          if (dv && Math.abs(dv.w / dv.h - w / h) < 0.01) {
            expect([w, h], `${s} for ${id}`).toEqual([dv.w, dv.h]);
          }
        }
      }
    });

    it("the ratio in each name is the ratio of its size", () => {
      for (const s of ALL) {
        const [a, b] = s.split(":").map(Number) as [number, number];
        const { w, h } = REFLOW_SHAPES[s];
        expect(Math.abs(w / h - a / b)).toBeLessThan(0.006);
      }
    });

    it("the six placements name one profile each and six shapes", () => {
      expect(REFLOW_PLACEMENTS).toHaveLength(6);
      expect(new Set(REFLOW_PLACEMENTS.map((p) => p.shape)).size).toBe(6);
      for (const p of REFLOW_PLACEMENTS) {
        expect(REFLOW_SHAPES[p.shape].profiles).toContain(p.profile);
      }
    });
  });

  d("the page", () => {
    const base = { lang: "en" as const, brand: BRAND, copy: EN };

    it("sets the page at the shape's own size", () => {
      for (const s of ALL) {
        const { w, h } = REFLOW_SHAPES[s];
        const html = reflowPage({ ...base, shape: s });
        expect(html).toContain(`--w:${w}px;--h:${h}px`);
      }
    });

    it("keeps the copy word for word and in Arabic digits for ar", () => {
      const en = reflowPage({ ...base, shape: "2:3" });
      expect(en).toContain("Afternoon tea, the slow way");
      const ar = reflowPage({ shape: "16:9", lang: "ar", brand: BRAND,
        copy: AR });
      expect(ar).toContain('dir="rtl"');
      expect(ar).toContain("٤٩ درهم");
    });

    it("shows no run mark in a reflowed headline (cm-ss-runs)", () => {
      const copy = { ...EN, headline: "A **slow** ==afternoon== ~tea~" };
      const html = reflowPage({ ...base, shape: "2:3", copy });
      expect(html).toContain("A slow afternoon tea");
      const h1 = /<h1>(.*?)<\/h1>/s.exec(html)![1]!;
      expect(h1).toBe("A slow afternoon tea");
    });

    it("holds the focal point in the crop", () => {
      const f = reflowPage({ ...base, shape: "4:3",
        focus: { x: 0.2, y: 0.75 } });
      expect(f).toContain("--focus:20% 75%");
      expect(reflowPage({ ...base, shape: "4:3" })).toContain(
        "--focus:50% 50%");
      expect(reflowPage({ ...base, shape: "4:3",
        focus: { x: -3, y: 9 } })).toContain("--focus:0% 100%");
    });

    it("puts the words beside the picture on wide shapes only", () => {
      const at = (s: ReflowShape) => {
        const h = reflowPage({ ...base, shape: s });
        return h.indexOf('class="txt"') < h.indexOf('class="pic"');
      };
      expect(at("1.91:1")).toBe(true);
      expect(at("16:9")).toBe(true);
      for (const s of ["1:1", "4:5", "2:3", "4:3"] as const) {
        expect(at(s)).toBe(false);
      }
    });

    it("draws brand art when there is no picture", () => {
      expect(reflowPage({ ...base, shape: "2:3" }))
        .toContain("radial-gradient");
    });

    it("refuses what a family layout refuses", () => {
      const long = { ...EN, headline: "x".repeat(71) };
      expect(() => reflowPage({ ...base, shape: "2:3", copy: long }))
        .toThrow(/headline is 71/);
      expect(() => reflowPage({ ...base, shape: "2:3",
        brand: { ...BRAND, colours: { ...BRAND.colours, ink: "red" } } }))
        .toThrow(/ink is not a hex/);
      expect(() => reflowPage({ ...base, shape: "2:3", lang: "ar" }))
        .toThrow(/not in Arabic/);
      expect(() => reflowPage({ ...base, shape: "2:3", brand: { ...BRAND,
        logoSvg: "<svg><script>1</script></svg>" } }))
        .toThrow(/script/);
    });

    it("refuses a picture made for another business", () => {
      const dir = tmp("reflow-tag");
      const f = photo(dir);
      expect(() => reflowPage({ ...base, shape: "2:3", photo: f,
        business: "Majlis Tea House" })).toThrow(/no business tag/);
      tagPicture(f, "A Dental Clinic");
      expect(() => reflowPage({ ...base, shape: "2:3", photo: f,
        business: "Majlis Tea House" })).toThrow(/not for/);
      tagPicture(f, "Majlis Tea House");
      expect(reflowPage({ ...base, shape: "2:3", photo: f,
        business: "Majlis Tea House" })).toContain("data:image/png");
    });
  });

let b: Browser;
beforeAll(async () => { if (chromiumReady()) b = await launch(); });
afterAll(async () => { await b?.close(); });
const describe = chromiumReady() ? d : d.skip;

function pngSize(f: string): [number, number] {
  const h = fs.readFileSync(f);
  return [h.readUInt32BE(16), h.readUInt32BE(20)];
}

/** A picture of two halves, drawn by ffmpeg: red then blue. */
function halves(dir: string, stack: "hstack" | "vstack"): string {
  const f = path.join(dir, `${stack}.png`);
  const src = (c: string) => ["-f", "lavfi", "-i", `color=c=${c}:s=200x200`];
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...src("red"),
    ...src("blue"), "-filter_complex", stack, "-frames:v", "1", f]);
  return f;
}

/** The colour of one pixel of a picture, by ffmpeg. */
function pixel(f: string, x: number, y: number): [number, number, number] {
  const raw = execFileSync("ffmpeg", ["-loglevel", "error", "-i", f, "-vf",
    `crop=1:1:${x}:${y}`, "-f", "rawvideo", "-pix_fmt", "rgb24",
    "-frames:v", "1", "-"], { maxBuffer: 1 << 20 });
  return [raw[0]!, raw[1]!, raw[2]!];
}

describe("every shape, both languages, at the copy limits", () => {
  for (const lang of ["en", "ar"] as const) {
    it(`${lang}: exact size, nothing spills`, async () => {
      const dir = tmp(`reflow-all-${lang}`);
      const bad: string[] = [];
      for (const copy of [lang === "en" ? EN : AR,
        lang === "en" ? FULL_EN : FULL_AR]) {
        for (const shape of ALL) {
          const out = path.join(dir, `${slug(shape)}-${copy.body!.length}`
            + ".png");
          const r = await reflowSlide({ shape, lang, brand: BRAND, copy },
            out, b);
          expect(pngSize(out)).toEqual([REFLOW_SHAPES[shape].w,
            REFLOW_SHAPES[shape].h]);
          if (r.overflow.length) bad.push(`${shape}: ${r.overflow[0]}`);
        }
      }
      expect(bad).toEqual([]);
    });
  }

  it("a pale brand, a logo and a picture still fit", async () => {
    const dir = tmp("reflow-pale");
    const f = photo(dir);
    const logo = `<svg viewBox="0 0 120 40"><rect width="120" height="40"`
      + ` fill="#B4572B"/></svg>`;
    for (const shape of ALL) {
      const r = await reflowSlide({ shape, lang: "en", copy: FULL_EN,
        brand: { ...PALE, logoSvg: logo }, photo: f },
      path.join(dir, `${slug(shape)}.png`), b);
      expect(r.overflow, shape).toEqual([]);
    }
  });

  it("the audit catches a spill (copy forced past its box)", async () => {
    const { REFLOW_AUDIT } = await import("../src/reflow-css");
    const page = await b.newPage({ viewport: { width: 1000, height: 1500 } });
    await page.setContent(reflowPage({ shape: "2:3", lang: "en",
      brand: BRAND, copy: FULL_EN }));
    await page.addStyleTag({ content: ".b{font-size:90px!important}" });
    const out = await page.evaluate(REFLOW_AUDIT) as string[];
    await page.close();
    expect(out.length).toBeGreaterThan(0);
  });
});

describe("the crop keeps the focal point", () => {
  it("a wide shape moves its crop across the picture", async () => {
    const dir = tmp("reflow-focus-x");
    const f = halves(dir, "hstack");
    const at = async (x: number) => {
      const out = path.join(dir, `x-${x}.png`);
      await reflowSlide({ shape: "16:9", lang: "en", brand: BRAND,
        copy: EN, photo: f, focus: { x, y: 0.5 } }, out, b);
      return pixel(out, 1500, 540);
    };
    const [l, r] = [await at(0), await at(1)];
    expect(l[0]).toBeGreaterThan(200);
    expect(l[2]).toBeLessThan(60);
    expect(r[2]).toBeGreaterThan(200);
    expect(r[0]).toBeLessThan(60);
  });

  it("a stacked shape moves its crop down the picture", async () => {
    const dir = tmp("reflow-focus-y");
    const f = halves(dir, "vstack");
    const at = async (y: number) => {
      const out = path.join(dir, `y-${y}.png`);
      await reflowSlide({ shape: "4:3", lang: "en", brand: BRAND,
        copy: EN, photo: f, focus: { x: 0.5, y } }, out, b);
      return pixel(out, 720, 230);
    };
    const [top, bottom] = [await at(0), await at(1)];
    expect(top[0]).toBeGreaterThan(200);
    expect(bottom[2]).toBeGreaterThan(200);
  });
});

describe("one post, six sizes, measured against the profiles", () => {
  it("every placement's file passes its profile", async () => {
    const dir = tmp("reflow-six");
    const rendered = await reflowSet({ lang: "en", brand: BRAND,
      copy: FULL_EN }, REFLOW_PLACEMENTS.map((p) => p.shape), dir);
    expect(rendered).toHaveLength(6);
    for (const p of REFLOW_PLACEMENTS) {
      const prof = PROFILES.find((x) => x.id === p.profile)!;
      const file = path.join(dir, `reflow-${slug(p.shape)}.jpg`);
      const m = await measureFile(file);
      expect([m.width, m.height]).toEqual([REFLOW_SHAPES[p.shape].w,
        REFLOW_SHAPES[p.shape].h]);
      const res = await checkFile(file, prof);
      expect(res.differences, p.profile).toEqual([]);
      expect(res.ok, p.profile).toBe(true);
    }
  });

  it("a set refuses a shape whose words spill, by name", async () => {
    const dir = tmp("reflow-spill");
    const tiny = { ...FULL_EN, headline: "A".repeat(70) };
    await expect(reflowSet({ lang: "en", brand: BRAND, copy: tiny },
      ["1.91:1"], dir)).rejects.toThrow(/reflow 1.91:1/);
    const ok = await reflowSet({ lang: "en", brand: BRAND, copy: tiny },
      ["1.91:1"], dir, { allowSpill: true });
    expect(ok[0]!.overflow.length).toBeGreaterThan(0);
  });
});
