// The pictures themselves: every family at every role in both
// languages renders at the network's size with nothing spilling, the
// families look unlike each other, and the guards catch real faults.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe as d, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { FAMILIES, familyOf } from "../src/families";
import { pageOf } from "../src/page";
import { chromiumReady, launch, renderSlide } from "../src/render";
import { renderSet } from "../src/set";
import { MARKETING_ROLES, MARKETING_SHAPES, type FamilyDef,
  type MarketingRole, type SlideInput } from "../src/types";
import { AR, BRAND, EN, input, photo, tmp } from "./kit";

let b: Browser;
beforeAll(async () => { if (chromiumReady()) b = await launch(); });
afterAll(async () => { await b?.close(); });

// Without a Chromium the pictures cannot be made: skip, as site-look does.
const describe = chromiumReady() ? d : d.skip;

const shapeOf = (r: MarketingRole) => r === "story" ? "9:16" as const
  : "4:5" as const;

function pngSize(f: string): [number, number] {
  const h = fs.readFileSync(f);
  return [h.readUInt32BE(16), h.readUInt32BE(20)];
}

describe("every family, every role, both languages", () => {
  for (const lang of ["en", "ar"] as const) {
    it(`renders ${lang} at the exact size with no spill`, async () => {
      const dir = tmp(`all-${lang}`);
      const bad: string[] = [];
      for (const f of FAMILIES) for (const role of MARKETING_ROLES) {
        const shape = shapeOf(role);
        const out = path.join(dir, `${f.id}-${role}.png`);
        const r = await renderSlide(input({ family: f.id, role, shape, lang,
          copy: lang === "en" ? EN : AR, index: role === "story" ? 2 : 1 }),
        out, b);
        if (r.overflow.length) bad.push(`${f.id}/${role}: ${r.overflow}`);
        const { w, h } = MARKETING_SHAPES[shape];
        expect(pngSize(out), `${f.id}/${role}`).toEqual([w, h]);
      }
      expect(bad).toEqual([]);
    });
  }
  it("holds a 1:1 post too, and the story's three frames", async () => {
    const dir = tmp("frames");
    for (const f of FAMILIES) {
      const sq = await renderSlide(input({ family: f.id, shape: "1:1" }),
        path.join(dir, `${f.id}-sq.png`), b);
      expect(sq.overflow, `${f.id} 1:1`).toEqual([]);
      for (const index of [1, 3]) {
        const r = await renderSlide(input({ family: f.id, role: "story",
          shape: "9:16", index }), path.join(dir, `${f.id}-s${index}.png`),
        b);
        expect(r.overflow, `${f.id} frame ${index}`).toEqual([]);
      }
    }
  });
});

/** A 24x30 luminance map of a picture, drawn in the browser. */
async function luma(file: string): Promise<number[]> {
  const p = await b.newPage();
  const url = `data:image/png;base64,${fs.readFileSync(file)
    .toString("base64")}`;
  const v = await p.evaluate(async (u) => {
    const img = new Image(); img.src = u; await img.decode();
    const c = document.createElement("canvas"); c.width = 24; c.height = 30;
    const g = c.getContext("2d")!; g.drawImage(img, 0, 0, 24, 30);
    const d = g.getImageData(0, 0, 24, 30).data; const o: number[] = [];
    for (let i = 0; i < d.length; i += 4) {
      o.push(0.3 * d[i]! + 0.59 * d[i + 1]! + 0.11 * d[i + 2]!);
    }
    return o;
  }, url);
  await p.close();
  return v;
}
const gap = (a: number[], c: number[]) => a.reduce((s, v, i) =>
  s + Math.abs(v - c[i]!), 0) / a.length;

describe("families do not look like recolours of each other (4nt)", () => {
  it("differ in layout by a clear margin, same brand and copy", async () => {
    const dir = tmp("distinct");
    const ph = photo(dir);
    const maps = new Map<string, number[]>();
    for (const f of FAMILIES) {
      const out = path.join(dir, `${f.id}.png`);
      await renderSlide(input({ family: f.id, photo: ph }), out, b);
      maps.set(f.id, await luma(out));
    }
    const close: string[] = [];
    const ids = [...maps.keys()];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length;
      j++) {
      const d = gap(maps.get(ids[i]!)!, maps.get(ids[j]!)!);
      if (d < 9) close.push(`${ids[i]} ~ ${ids[j]}: ${d.toFixed(1)}`);
    }
    expect(close).toEqual([]);
  });
});

describe("the guards catch real faults", () => {
  const withHtml = (role: MarketingRole, html: string): FamilyDef =>
    ({ ...familyOf("hearth", true), html: { ...familyOf("hearth", true).html,
      [role]: html } });
  const run = (i: SlideInput, fam: FamilyDef) =>
    renderSlide(i, path.join(tmp("fault"), "x.png"), b, fam);

  it("finds a headline that outgrows its box", async () => {
    const fam = withHtml("post", `<div class="s"><h1 data-fit style=
      "height:60px;overflow:hidden;font-size:120px">{headline}</h1></div>`);
    const r = await run(input({ copy: { headline: "Two long lines of "
      + "words that will not fit" } }), fam);
    expect(r.overflow.join()).toMatch(/spills/);
  });
  it("finds text outside the margin of the slide", async () => {
    const fam = withHtml("post", `<div class="s"><p style="position:
      absolute;left:2px;top:500px">{headline}</p></div>`);
    expect((await run(input(), fam)).overflow.join())
      .toMatch(/leaves the slide/);
  });
  it("finds story words under the app's top and bottom bands", async () => {
    const top = withHtml("story", `<div class="s"><p style="position:
      absolute;left:60px;top:90px">{headline}</p></div>`);
    const r = await run(input({ role: "story", shape: "9:16" }), top);
    expect(r.overflow.join()).toMatch(/covered bands/);
    const low = withHtml("story", `<div class="s"><p style="position:
      absolute;left:60px;top:1700px">{headline}</p></div>`);
    expect((await run(input({ role: "story", shape: "9:16" }), low))
      .overflow.join()).toMatch(/covered bands/);
  });
  it("finds two text blocks laid over each other", async () => {
    const fam = withHtml("post", `<div class="s"><h1 data-fit style="
      position:absolute;left:60px;top:300px">{headline}</h1><p data-fit
      style="position:absolute;left:60px;top:330px">{kicker}</p></div>`);
    expect((await run(input(), fam)).overflow.join()).toMatch(/overlaps/);
  });
  it("finds words hidden under a picture or a scrim", async () => {
    const fam = withHtml("post", `<div class="s"><p style="margin:300px 60px">
      {headline}</p><div class="ph" style="position:absolute;inset:0;
      {bg}"></div></div>`);
    expect((await run(input(), fam)).overflow.join())
      .toMatch(/is hidden under/);
  });
  it("finds text set too small for a phone", async () => {
    const fam = withHtml("post", `<div class="s"><p style="margin:300px 60px;
      font-size:18px">{headline}</p></div>`);
    expect((await run(input(), fam)).overflow.join())
      .toMatch(/is set at 18 px/);
  });
  it("finds two words laid over each other (any text)", async () => {
    const fam = withHtml("post", `<div class="s"><p style="position:absolute;
      left:60px;top:300px;font-size:60px">{headline}</p><span style="
      position:absolute;left:80px;top:310px;font-size:40px">{kicker}</span>
      </div>`);
    expect((await run(input(), fam)).overflow.join()).toMatch(/overlaps/);
  });
  it("stops a set whose slide spills, naming the slide", async () => {
    const copy = { headline: "Antidisestablishmentarianism".repeat(2) };
    await expect(renderSet({ kind: "post", shape: "4:5", lang: "en",
      brand: BRAND, family: "monolith", proof: true,
      slides: [{ copy }] }, tmp("spill"),
    { browser: b })).rejects.toThrow(/slide 1 \(post, monolith\)/);
  });
});

describe("what the picture and the language do", () => {
  it("shows the supplied picture, not the brand's own art", async () => {
    const dir = tmp("photo");
    const a = path.join(dir, "a.png"), c = path.join(dir, "c.png");
    await renderSlide(input({ family: "collage", role: "cover" }), a, b);
    await renderSlide(input({ family: "collage", role: "cover",
      photo: photo(dir) }), c, b);
    expect(gap(await luma(a), await luma(c))).toBeGreaterThan(8);
  });
  it("sets Arabic right to left in an Arabic face with no tracking",
    async () => {
      for (const f of FAMILIES) {
        const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
        await p.setContent(pageOf(input({ family: f.id, lang: "ar",
          copy: AR })));
        await p.evaluate(() => document.fonts.ready);
        const s = await p.evaluate(() => {
          const e = document.querySelector("h1")!;
          const c = getComputedStyle(e);
          return { dir: c.direction, ls: c.letterSpacing,
            ff: c.fontFamily.split(",")[0], tt: c.textTransform };
        });
        await p.close();
        expect(s.dir, f.id).toBe("rtl");
        expect(["normal", "0px"], f.id).toContain(s.ls);
        expect(s.ff, f.id).toMatch(/Noto (Kufi|Sans) Arabic/);
        expect(s.tt, f.id).toBe("none");
      }
    });
});
