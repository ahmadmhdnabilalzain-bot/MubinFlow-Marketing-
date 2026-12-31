// The library: every logo draws, recolours, renames, moves and exports.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKETING_FONTS, MARKETING_FONT_FILES, MARKETING_KIT_LOGOS,
  MARKETING_LAYOUTS, MARKETING_LOGOS,
  marketingLogo, marketingLogoCss, marketingLogoNormalise, marketingLogoRoles,
  marketingLogoSchema, marketingLogoSvg,
} from "../src/index";

const pkg = path.resolve(__dirname, "..");

async function inkShare(svg: string, px = 160): Promise<number> {
  const img = await loadImage(Buffer.from(svg));
  const cv = createCanvas(px, Math.round(px * img.height / img.width));
  const g = cv.getContext("2d");
  g.drawImage(img, 0, 0, cv.width, cv.height);
  const d = g.getImageData(0, 0, cv.width, cv.height).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i]! > 40) n++;
  return n / (cv.width * cv.height);
}

describe("the list", () => {
  it("holds 75 logos with unique ids and at least one row each", () => {
    expect(MARKETING_LOGOS.length).toBe(75);
    expect(new Set(MARKETING_LOGOS.map((l) => l.id)).size).toBe(75);
    for (const l of MARKETING_LOGOS) {
      expect(l.rows.length, l.id).toBeGreaterThan(0);
      expect(l.tags.length, l.id).toBeGreaterThanOrEqual(4);
      expect(l.colours.length, l.id).toBe(l.roles.length);
    }
  });
  it("answers every placeholder-logo row of the catalogue", () => {
    const slugs = new Set<string>();
    for (const f of ["d", "d2", "d3"]) {
      const rows = JSON.parse(readFileSync(path.join(pkg, "../../org/"
        + `horizonx-catalogue/${f}.json`), "utf8")) as { url: string |
        string[]; gap?: { unit: string }; ours?: string[] }[];
      for (const r of rows) {
        const mine = r.gap?.unit === "placeholder-logo-library"
          || (r.ours ?? []).some((x) => x.startsWith("packages/logo-library"));
        if (mine) slugs.add((Array.isArray(r.url) ? r.url.join("") : r.url)
          .split("/").pop()!);
      }
    }
    expect(slugs.size).toBe(75);
    const held = new Set(MARKETING_LOGOS.flatMap((l) => l.rows));
    expect([...slugs].filter((s) => !held.has(s))).toEqual([]);
    expect([...held].filter((s) => !slugs.has(s))).toEqual([]);
  });
});

describe("each logo", () => {
  for (const l of MARKETING_LOGOS) {
    it(`${l.id} draws a clean, visible svg`, async () => {
      const svg = marketingLogoSvg(l.id);
      expect(svg.startsWith("<svg xmlns=\"http://www.w3.org/2000/svg\""))
        .toBe(true);
      expect(svg).not.toMatch(/<script|href=|javascript:|http:\/\/(?!www\.w3)/);
      expect(svg).not.toContain("NaN");
      expect(await inkShare(marketingLogoSvg(l.id, { animate: false })))
        .toBeGreaterThan(0.04);
      expect(await inkShare(marketingLogoSvg(l.id, { animate: false,
        part: "mark" }))).toBeGreaterThan(0.06);
    });
    it(`${l.id} uses every colour role`, () => {
      const roles = marketingLogoRoles(l);
      roles.forEach((role, i) => {
        const probe = "#0a0b0c";
        const cs = roles.map((_, k) => (k === i ? probe
          : `#${(0x20 + k * 9).toString(16)}${(0x30 + k).toString(16)}40`));
        const svg = marketingLogoSvg(l.id, { colours: cs, animate: false });
        expect(svg, `${l.id}: role ${role} is not drawn`).toContain(probe);
      });
    });
  }
});

describe("options", () => {
  it("recolours, renames and re-lays out", () => {
    const a = marketingLogoSvg("finch");
    const b = marketingLogoSvg("finch", { colours: ["#112233"] });
    expect(b).toContain("#112233");
    expect(b).not.toBe(a);
    expect(marketingLogoSvg("finch", { name: "Acme", layout: "stack" }))
      .not.toBe(marketingLogoSvg("finch", { name: "Acme" }));
    expect(marketingLogoSvg("finch", { font: "bebas" })).not.toBe(a);
  });
  it("refuses a bad colour, too many colours, a bad name and ground", () => {
    expect(() => marketingLogoSvg("finch", { colours: ["red"] }))
      .toThrow(/not a #rrggbb colour/);
    expect(() => marketingLogoSvg("finch", { colours: Array(9).fill(
      "#000000") })).toThrow(/colours for/);
    expect(() => marketingLogoSvg("finch", { name: "<b>" }))
      .toThrow(/1 to 40 characters/);
    expect(() => marketingLogoSvg("finch", { name: "" }))
      .toThrow(/1 to 40 characters/);
    expect(() => marketingLogoSvg("finch", { ground: "#fff" }))
      .toThrow(/ground/);
    expect(() => marketingLogo("nope")).toThrow(/no logo/);
  });
  it("sets a lettermark's initial from the name", () => {
    expect(marketingLogoSvg("script-letter", { name: "Zed" }))
      .not.toBe(marketingLogoSvg("script-letter", { name: "Amy" }));
  });
  it("the mark alone is a smaller svg than the lockup", () => {
    const w = (s: string) => Number(/viewBox="0 0 ([\d.]+)/.exec(s)![1]);
    expect(w(marketingLogoSvg("finch", { part: "mark" })))
      .toBeLessThan(w(marketingLogoSvg("finch")));
  });
});

describe("movement", () => {
  it("moves on load and stops for reduced motion", () => {
    for (const l of MARKETING_LOGOS) {
      const live = marketingLogoSvg(l.id);
      expect(live, l.id).toContain("<style>");
      expect(live, l.id).toContain("prefers-reduced-motion:reduce");
      expect(live, l.id).toContain(`.mf-${l.id} .a`);
      expect(live, l.id).toContain('class="a"');
      expect(marketingLogoSvg(l.id, { animate: false }), l.id)
        .not.toContain("<style>");
    }
  });
  it("every motion has its keyframes", () => {
    for (const m of ["pop", "turn", "draw", "rise", "slide"] as const) {
      expect(marketingLogoCss(m, "x")).toContain("@keyframes mfp");
    }
  });
});

describe("the controls", () => {
  it("offers a colour per role, the name, layout, face and motion", () => {
    const s = marketingLogoSchema("finch");
    expect(s.filter((c) => c.kind === "colour").length)
      .toBe(marketingLogoRoles(marketingLogo("finch")).length);
    expect(s.map((c) => c.key)).toEqual(expect.arrayContaining(["name",
      "layout", "font", "animate"]));
  });
  it("reads settings and throws on what it does not know", () => {
    const o = marketingLogoNormalise("finch", { colour0: "#abcdef",
      name: "Acme", layout: "stack", font: "poppins", animate: false });
    expect(o.colours![0]).toBe("#abcdef");
    expect(o.layout).toBe("stack");
    expect(() => marketingLogoNormalise("finch", { speed: 2 }))
      .toThrow(/no control "speed"/);
    expect(() => marketingLogoNormalise("finch", { layout: "up" }))
      .toThrow(/not offered/);
    expect(() => marketingLogoNormalise("finch", { font: "comic" }))
      .toThrow(/not offered/);
    expect(() => marketingLogoNormalise("finch", { animate: "yes" }))
      .toThrow(/true or false/);
  });
});

describe("the faces", () => {
  it("every face is on disk with its licence beside it", () => {
    expect(MARKETING_FONTS.length).toBe(8);
    expect(MARKETING_LAYOUTS.length).toBe(5);
    for (const [id, file] of Object.entries(MARKETING_FONT_FILES)) {
      expect(existsSync(file), id).toBe(true);
      const lic = file.replace(/-(Bold|Regular)\.(ttf|otf)$/, "-OFL.txt");
      expect(existsSync(lic), `${id}: ${lic}`).toBe(true);
      expect(readFileSync(lic, "utf8")).toContain("Open Font License");
    }
  });
});

describe("the marks drawn for the kit", () => {
  it("holds 12 plain filled marks beside the catalogue's 75", () => {
    expect(MARKETING_KIT_LOGOS.length).toBe(12);
    const ids = new Set([...MARKETING_LOGOS, ...MARKETING_KIT_LOGOS]
      .map((l) => l.id));
    expect(ids.size).toBe(75 + 12);
  });
  for (const l of MARKETING_KIT_LOGOS) {
    it(`${l.id} is found, draws, and carries no stroke or gradient`,
      async () => {
        expect(marketingLogo(l.id)).toBe(l);
        const art = l.draw(l.colours.concat("#000000"), "Olive");
        expect(art).not.toMatch(/stroke|gradient|filter|mask|clip/);
        expect(l.colours.length).toBe(l.roles.length);
        expect(l.tags.length).toBeGreaterThanOrEqual(4);
        const svg = marketingLogoSvg(l.id, { animate: false });
        expect(svg).not.toContain("NaN");
        expect(await inkShare(svg)).toBeGreaterThan(0.04);
      });
  }
});
