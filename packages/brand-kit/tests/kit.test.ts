import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildKit, KitRefused, writeKit } from "../src";
import { arabicCheck, clearSpaceCheck, contrastCheck, palettePdf,
  palettePng, paletteSvg, svgClean } from "../src/checks";
import { layout } from "../src/lockups";
import { lockupSvg } from "../src/svg";
import { legibleCheck } from "../src/legible";
import { parsePath } from "../src/geometry";
import { shape } from "../src/fonts";
import { encodePng, render } from "../src/raster";
import { faded, sidra } from "./brands";

const kit = buildKit(sidra);

describe("a made-up bilingual brand's kit", () => {
  it("passes every check and lists every file in the manifest", () => {
    expect(kit.checks.every((c) => c.ok)).toBe(true);
    const m = JSON.parse(kit.manifest);
    expect(m.files).toHaveLength(kit.files.length);
    for (const f of m.files) {
      expect(f.sha256).toMatch(/^[0-9a-f]{64}$/);
    }
    const paths = m.files.map((f: { path: string }) => f.path);
    for (const p of ["guide.html", "colours.json", "type.json",
      "tokens.json", "tokens.css", "icons/favicon.ico",
      "svg/sidra-bilingual-reversed.svg",
      "pdf/sidra-arabic-black.pdf",
      "png/sidra-horizontal-colour-512-ground.png"]) {
      expect(paths).toContain(p);
    }
  });

  it("writes to a folder", () => {
    const dir = mkdtempSync(join(tmpdir(), "kit-"));
    writeKit(kit, dir);
    expect(readdirSync(dir)).toContain("manifest.json");
    const svg = readFileSync(join(dir, "svg/sidra-stacked-colour.svg"),
      "utf8");
    expect(svg).not.toMatch(/<text|<image|href|transform/);
  });

  it("keeps CMYK as a starting point and the fonts' licences", () => {
    const c = JSON.parse(String(kit.files.find(
      (f) => f.path === "colours.json")!.bytes));
    expect(c.note).toContain("starting point");
    const l = kit.files.find((f) => f.path === "licences/fonts.json");
    expect(String(l!.bytes)).toContain("SIL Open Font License");
  });

  it("is refused for a brand that breaks contrast and clear space", () => {
    let e: unknown;
    try { buildKit(faded); } catch (x) { e = x; }
    expect(e).toBeInstanceOf(KitRefused);
    const r = (e as KitRefused).reasons.join("\n");
    expect(r).toMatch(/contrast-wcag-aa: pale on cream/);
    expect(r).toMatch(/clear-space: .* clear space/);
  });
});

describe("checks that bite", () => {
  const lk = layout(sidra, "horizontal");
  const svg = lockupSvg(sidra, lk, "colour");
  it("refuses live text, bitmaps, references, no viewBox", () => {
    expect(svgClean("a", svg).ok).toBe(true);
    for (const bad of [svg.replace("<title>", "<text>x</text><title>"),
      svg.replace("<title>", '<image href="x.png"/><title>'),
      svg.replace("<title>", '<path fill="url(#g)"/><title>'),
      svg.replace(/viewBox="[^"]*"/, "")]) {
      expect(svgClean("a", bad).ok).toBe(false);
    }
  });
  it("refuses a colour outside the palette", () => {
    expect(paletteSvg(sidra, "a", svg).ok).toBe(true);
    const bad = svg.replace("#1F4D3A", "#123456");
    expect(paletteSvg(sidra, "a", bad).ok).toBe(false);
    const px = render([{ cmds: parsePath("M0 0H4V4H0Z"), hex: "#123456" }],
      4, 4, 4, 4);
    expect(palettePng(sidra, "a", encodePng(px),
      { w: 4, h: 4, ground: false }).ok).toBe(false);
    expect(palettePdf(sidra, "a", Buffer.from("0.1 0.2 0.3 rg")).ok)
      .toBe(false);
  });
  it("takes an edge blend and refuses a flat patch of another colour",
    () => {
      const of = (d: string, hex: string) => ({ cmds: parsePath(d), hex });
      const want = { w: 40, h: 40, ground: true };
      const sheet = of("M0 0H40V40H0Z", "#FFFFFF");
      const patch = of("M10 10H20V20H10Z", "#B04060");
      expect(palettePng(sidra, "a", encodePng(render([sheet, patch], 40, 40,
        40, 40)), want).ok).toBe(false);
      // one pixel mixed of the three colours that meet beside it
      const three = sidra.palette.slice(0, 3).map((p) => [1, 3, 5]
        .map((i) => parseInt(p.hex.slice(i, i + 2), 16)));
      const joint = (mix: number[]) => {
        const data = new Uint8Array(40 * 40 * 4).fill(255);
        for (let i = 0; i < 1600; i++) {
          data.set(three[i % 40 < 20 ? 0 : i < 800 ? 1 : 2]!, i * 4);
        }
        data.set(mix, (20 * 40 + 20) * 4);
        return palettePng(sidra, "a", encodePng({ w: 40, h: 40,
          data: Buffer.from(data) }), want).ok;
      };
      expect(joint([0, 1, 2].map((k) => Math.round((three[0]![k]!
        + three[1]![k]! + three[2]![k]!) / 3)))).toBe(true);
      expect(joint([255, 0, 255])).toBe(false);
    });
  it("states the contrast ratio and refuses a weak pair", () => {
    const c = contrastCheck(sidra);
    expect(c.detail[0]).toMatch(/8\.55:1/);
    expect(contrastCheck(faded).ok).toBe(false);
  });
  it("refuses a hairline mark at the smallest size", () => {
    const line = parsePath("M0 49.8H100V50.2H0Z");
    expect(legibleCheck("hair", line, 100, 100, 24).ok).toBe(false);
    const bar = parsePath("M0 40H100V60H0Z");
    expect(legibleCheck("bar", bar, 100, 100, 24).ok).toBe(true);
  });
  it("refuses a lockup whose artboard is inside the clear space", () => {
    const tight = layout({ ...sidra, lockups: { ...sidra.lockups,
      padding: 0.2 } }, "horizontal");
    const s = lockupSvg(sidra, tight, "colour");
    expect(clearSpaceCheck(sidra, tight, s).ok).toBe(false);
    expect(clearSpaceCheck(sidra, lk, svg).ok).toBe(true);
  });
});

describe("Arabic", () => {
  it("is shaped (joined) before outlining and runs right to left", () => {
    const s = shape("noto-sans-arabic-bold", "سدرة");
    expect(s.direction).toBe("rtl");
    expect(s.glyphIds.join()).not.toBe(s.nominalIds.join());
    const lk = layout(sidra, "arabic");
    const svg = lockupSvg(sidra, lk, "colour");
    expect(arabicCheck(sidra, lk, svg).ok).toBe(true);
    expect(lk.boxes.mark!.x0).toBeGreaterThan(lk.boxes.arabic!.x1);
  });
  it("refuses a mirrored file and a Latin font for Arabic", () => {
    const lk = layout(sidra, "arabic");
    const svg = lockupSvg(sidra, lk, "colour")
      .replace("<path", '<path transform="scale(-1 1)"');
    expect(arabicCheck(sidra, lk, svg).ok).toBe(false);
    const wrong = { ...sidra, wordmark: { ...sidra.wordmark,
      arabic: { text: "سدرة", font: "inter-bold", colour: "green" } } };
    expect(() => buildKit(wrong)).toThrow(/latin font/);
  });
});

describe("the identity decision", () => {
  it("refuses a paper-coloured mark shape and unknown fonts", () => {
    const m = { ...sidra, mark: { grid: 100, shapes: [
      { rect: [0, 0, 10, 10] as [number, number, number, number],
        fill: "cream" }] } };
    expect(() => buildKit(m)).toThrow(/paper colour/);
    const f = { ...sidra, wordmark: { latin: { text: "A", font: "nope",
      colour: "green" } } };
    expect(() => buildKit(f)).toThrow(/not in the registry/);
  });
  it("turns an arc into curves, no tracing step", () => {
    expect(parsePath("M0 0A5 5 0 0 1 10 0").map((c) => c.t))
      .toEqual(["M", "C", "C"]);
  });
});
