import jpeg from "jpeg-js";
import { describe, expect, it } from "vitest";
import { buildKitFull, MATRIX, matrixPaths, type FullKit } from "../src";
import { epsCheck, lockupEps } from "../src/eps";
import { faviconCheck, faviconSvg, manifestCheck } from "../src/favicon";
import { jpgCheck, readSof } from "../src/jpg";
import { layout, lockupNames } from "../src/lockups";
import { decodePng, render } from "../src/raster";
import { layers } from "../src/svg";
import { webpCheck, encodeWebp } from "../src/webp";
import { defFileX4, structureCheckX4 } from "../src/print-x4";
import { loadProfile } from "../src/print-profile";
import { androidChecks, outsideCircle } from "../src/app-icons";
import { AVATARS, strayInk } from "../src/social";
import { sidra } from "./brands";

let kit: FullKit;
const get = (p: string) => kit.files.find((f) => f.path === p)!;
const text = (p: string) => get(p).bytes.toString("utf8");

describe("the full logo kit", () => {
  it("builds with every check passing", async () => {
    kit = await buildKitFull(sidra, { profile: null });
    const bad = kit.checks.filter((c) => !c.ok);
    expect(bad).toEqual([]);
  }, 120000);

  it("holds every file of the matrix, and nothing outside it", () => {
    const lks = lockupNames(sidra);
    const have = new Set(kit.files.map((f) => f.path));
    const pend = new Set(kit.pending.map((p) => p.path));
    for (const r of MATRIX) {
      for (const p of r.paths(sidra.slug, lks)) {
        expect(have.has(p) || (r.status === "gs" && pend.has(p))).toBe(true);
      }
    }
    expect(JSON.parse(kit.manifest).matrix.eps.length).toBe(20);
  });

  it("lists print files as pending with a next step, not as lost", () => {
    expect(kit.pending.length).toBe(20);
    for (const p of kit.pending) {
      expect(p.next).toMatch(/operator/);
    }
    expect(text("notes/hand-over.md")).toMatch(/open in Adobe Illustrator/);
    expect(kit.files.some((f) => f.path.endsWith(".ai"))).toBe(false);
  });

  it("writes EPS that is flat, RGB and in the palette", () => {
    const eps = get("eps/sidra-horizontal-colour.eps").bytes;
    expect(eps.toString("latin1")).toMatch(/^%!PS-Adobe-3.0 EPSF-3.0/);
    expect(eps.toString("latin1")).toMatch(/%%BoundingBox: 0 0 200 \d+/);
    expect(epsCheck(sidra, "e", eps).ok).toBe(true);
    const bad = Buffer.from(eps.toString("latin1")
      .replace("setrgbcolor", "setrgbcolor\n(x) show\n0 0 setcmykcolor"));
    expect(epsCheck(sidra, "e", bad).ok).toBe(false);
    const off = Buffer.from(eps.toString("latin1")
      .replace(/^0\.12\d* /m, "0.5 "));
    expect(epsCheck(sidra, "e", off).ok).toBe(false);
  });

  it("writes JPG: size, three components, sRGB, no clear pixels", () => {
    const b = get("jpg/sidra-horizontal-colour-600.jpg").bytes;
    const s = readSof(b)!;
    expect(s.w).toBe(600);
    expect(s.comps).toBe(3);
    const d = jpeg.decode(b, { useTArray: true, formatAsRGBA: true });
    [0xf7, 0xf1, 0xe3].forEach((v, i) =>
      expect(Math.abs(d.data[i]! - v)).toBeLessThan(6));
    expect(d.data[3]).toBe(255);
    const wrong = jpgCheck("j", b, { w: 601, h: s.h, ground: "#F7F1E3" });
    expect(wrong.ok).toBe(false);
    expect(jpgCheck("j", Buffer.from("nope"), { w: 1, h: 1,
      ground: "#000000" }).ok).toBe(false);
    expect(jpgCheck("j", b, { w: 600, h: s.h, ground: "#000000" }).ok)
      .toBe(false);
  });

  it("writes WebP with alpha at the stated sizes", async () => {
    const b = get("webp/sidra-stacked-colour-400.webp").bytes;
    expect(b.toString("latin1", 8, 12)).toBe("WEBP");
    const lk = layout(sidra, "stacked");
    const h = Math.round(400 * lk.height / lk.width);
    expect((await webpCheck("w", b, { w: 400, h, clear: true })).ok)
      .toBe(true);
    expect((await webpCheck("w", b, { w: 400, h, clear: false })).ok)
      .toBe(false);
    expect((await webpCheck("w", b, { w: 399, h, clear: true })).ok)
      .toBe(false);
    const solid = render(layers(sidra, lk, "colour"), lk.width, lk.height,
      40, 40, "#F7F1E3");
    const w2 = await encodeWebp(solid);
    expect((await webpCheck("w", w2, { w: 40, h: 40, clear: true })).ok)
      .toBe(false);
  });

  it("writes an SVG favicon with a dark rule and a true manifest", () => {
    const svg = text("icons/favicon.svg");
    expect(svg).toMatch(/prefers-color-scheme: dark/);
    expect(svg.length).toBeLessThan(10240);
    const flat = svg.replace("prefers-color-scheme: dark", "x");
    expect(faviconCheck(sidra, "f", flat).ok).toBe(false);
    expect(faviconCheck(sidra, "f", svg.replace("#1F4D3A", "#123456")).ok)
      .toBe(false);
    const m = text("icons/site.webmanifest");
    expect(manifestCheck(sidra, "m", m, kit.files).ok).toBe(true);
    const lie = m.replace('"192x192"', '"256x256"');
    expect(manifestCheck(sidra, "m", lie, kit.files).ok).toBe(false);
    expect(faviconSvg(sidra)).toBe(svg);
  });

  it("writes Android layers inside the safe circle", () => {
    const fg = decodePng(get("app/android/ic_launcher_foreground-432.png")
      .bytes);
    expect(fg.w).toBe(432);
    expect(fg.data[3]).toBe(0);
    expect(outsideCircle(fg, 33 * 4 + 1.5)).toBe(0);
    expect(outsideCircle(fg, 20)).toBeGreaterThan(0);
    expect(androidChecks("a", fg, "foreground").ok).toBe(true);
    const bg = decodePng(get("app/android/ic_launcher_background-432.png")
      .bytes);
    expect(androidChecks("a", bg, "background").ok).toBe(true);
    expect(androidChecks("a", fg, "background").ok).toBe(false);
    const mono = decodePng(get("app/android/ic_launcher_monochrome-432.png")
      .bytes);
    for (let i = 0; i < mono.w * mono.h; i++) {
      if (mono.data[i * 4 + 3]! > 0) {
        expect([...mono.data.subarray(i * 4, i * 4 + 3)]).toEqual([0, 0, 0]);
      }
    }
    expect(text("app/android/ic_launcher.xml")).toMatch(/<monochrome/);
    expect(text("app/android/ic_launcher_foreground.svg"))
      .toMatch(/viewBox="0 0 108 108"/);
  });

  it("writes iOS icons opaque at every size", () => {
    for (const px of [1024, 180, 20]) {
      const im = decodePng(get(`app/ios/AppIcon-${px}.png`).bytes);
      expect([im.w, im.h]).toEqual([px, px]);
      for (let i = 0; i < px * px; i++) {
        if (im.data[i * 4 + 3] !== 255) throw new Error("clear pixel");
      }
    }
    expect(text("app/ios/icon-composer/foreground.svg"))
      .toMatch(/viewBox="0 0 1024 1024"/);
  });

  it("writes avatars whose art fits the circle crop", () => {
    for (const a of AVATARS) {
      for (const s of ["light", "dark"]) {
        const p = `social/sidra-${a.platform}-${a.px}-${s}.png`;
        const im = decodePng(get(p).bytes);
        expect(im.w).toBe(a.px);
        const g = [...im.data.subarray(0, 3)];
        const hex = "#" + g.map((v) => v.toString(16).padStart(2, "0"))
          .join("");
        expect(strayInk(im, hex, a.px * 0.32)).toBe(0);
        expect(strayInk(im, hex, a.px * 0.1)).toBeGreaterThan(0);
      }
    }
  });
});

describe("profile pictures", () => {
  it("writes each one square and round, and no cover banner", () => {
    const social = kit.files.map((f) => f.path)
      .filter((p) => p.startsWith("social/"));
    expect(social).toHaveLength(AVATARS.length * 4);
    for (const a of AVATARS) for (const s of ["light", "dark"]) {
      const name = `social/sidra-${a.platform}-${a.px}-${s}`;
      const square = decodePng(get(`${name}.png`).bytes);
      const round = decodePng(get(`${name}-round.png`).bytes);
      expect(square.data[3]).toBe(255);
      expect(round.data[3]).toBe(0);
      const mid = (a.px * a.px / 2 + a.px / 2) * 4;
      expect([...round.data.subarray(mid, mid + 4)])
        .toEqual([...square.data.subarray(mid, mid + 4)]);
    }
  });
});

describe("PDF/X-4", () => {
  const prof = { id: "p", name: "Test CMYK", file: "x.icc", inkLimit: 300 };
  it("marks X-4 and names the output intent in its definition", () => {
    const d = defFileX4("T", prof);
    expect(d).toMatch(/GTS_PDFXVersion \(PDF\/X-4\)/);
    expect(d).toMatch(/OutputIntent/);
    expect(d).toMatch(/DestOutputProfile/);
  });
  it("refuses a file that lacks the X-4 mark or the intent", () => {
    expect(structureCheckX4("f", Buffer.from("%PDF-1.6")).ok).toBe(false);
    const good = Buffer.from("PDF/X-4 /OutputIntents /DestOutputProfile " +
      "/TrimBox");
    expect(structureCheckX4("f", good).ok).toBe(true);
    expect(structureCheckX4("f", Buffer.from(good + " /DeviceRGB")).ok)
      .toBe(false);
  });
  it("refuses a profile that is not CMYK before any file is made", () => {
    expect(() => loadProfile("/nonexistent.icc", "x")).toThrow();
  });
});

describe("EPS writer", () => {
  it("flips y and stays inside its box", () => {
    const lk = layout(sidra, "mark");
    const eps = lockupEps("t", layers(sidra, lk, "colour"), lk.width,
      lk.height);
    expect(epsCheck(sidra, "e", eps).ok).toBe(true);
  });
});
