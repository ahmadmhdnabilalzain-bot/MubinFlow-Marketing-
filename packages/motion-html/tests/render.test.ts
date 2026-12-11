import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  captions,
  diff,
  endCard,
  kineticType,
  logoReveal,
  lowerThird,
  probe,
  renderPiece,
  sample,
  formats,
  type Format,
  type Piece,
} from "../src";
import { arabicLine, brand, brandAr } from "./fixtures";

const dir = mkdtempSync(join(tmpdir(), "motion-html-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

async function make(name: string, p: Piece, f: Format, b = brand) {
  const out = join(dir, `${name}.mp4`);
  await renderPiece(p, b, { out, format: f, quality: "draft" });
  return out;
}

describe("a two-second clip", () => {
  it("renders 60 frames at the right size and length", async () => {
    const out = await make(
      "kin-en",
      kineticType(brand, { text: "Make it move", duration: 2 }),
      "16:9",
    );
    const info = probe(out);
    expect(info.frames).toBe(60);
    expect(info.duration).toBeCloseTo(2, 1);
    expect([info.width, info.height]).toEqual([1920, 1080]);
  });

  it("is a pure function of time: the same render twice matches", async () => {
    const p = lowerThird(brand, { title: "Sara Ahmed", duration: 2 });
    const a = await make("lt-a", p, "16:9");
    const b = await make("lt-b", p, "16:9");
    expect(diff(sample(a, 1), sample(b, 1))).toBe(0);
  });

  it("changes over time and is not blank", async () => {
    const out = join(dir, "kin-en.mp4");
    expect(existsSync(out)).toBe(true);
    const early = sample(out, 0);
    const mid = sample(out, 1.2);
    const gone = sample(out, 1.95);
    expect(diff(early, mid)).toBeGreaterThan(2);
    expect(Math.max(...mid)).toBeGreaterThan(200);
    expect(diff(early, gone)).toBeLessThan(1);
  });
});

describe("all three formats", () => {
  const cases = Object.keys(formats) as Format[];
  it.each(cases)("renders the end card in %s", async (f) => {
    const p = endCard(brand, { headline: "Book", cta: "Call", duration: 2 });
    const out = await make(`end-${f.replace(":", "x")}`, p, f);
    const info = probe(out);
    const { w, h } = formats[f];
    expect([info.width, info.height]).toEqual([w, h]);
    expect(info.frames).toBe(60);
    expect(Math.max(...sample(out, 1.4))).toBeGreaterThan(100);
  });
});

describe("right to left", () => {
  const centroid = (b: Buffer, w: number) => {
    let sum = 0;
    let mass = 0;
    b.forEach((v, i) => {
      if (v > 200) {
        sum += i % w;
        mass += 1;
      }
    });
    return mass === 0 ? -1 : sum / mass / w;
  };

  it("brings the first Arabic word in on the right", async () => {
    const out = await make(
      "kin-ar",
      kineticType(brandAr, { text: arabicLine, duration: 2 }),
      "9:16",
      brandAr,
    );
    const info = probe(out);
    expect([info.width, info.height]).toEqual([1080, 1920]);
    expect(info.frames).toBe(60);
    const ar = centroid(sample(out, 0.5, 108, 192), 108);
    expect(ar).toBeGreaterThan(0.5);
    const full = centroid(sample(out, 1.6, 108, 192), 108);
    expect(full).toBeGreaterThan(0.2);
  });

  it("brings the first English word in on the left", async () => {
    const out = join(dir, "kin-en.mp4");
    const en = centroid(sample(out, 0.35, 192, 108), 192);
    expect(en).toBeGreaterThan(0);
    expect(en).toBeLessThan(0.5);
  });
});

describe("captions and logo reveal", () => {
  it("shows only the cue that is current", async () => {
    const cues = [
      { text: "First line", start: 0.1, end: 0.9 },
      { text: "Second line", start: 1.1, end: 1.8 },
    ];
    const piece = captions(brand, { cues, duration: 2 });
    const out = await make("cap", piece, "1:1");
    const lit = (at: number) =>
      sample(out, at, 256, 256).filter((v) => v > 128).length;
    expect(lit(0.5)).toBeGreaterThan(50);
    expect(lit(1.5)).toBeGreaterThan(50);
    expect(lit(1.0)).toBe(0);
    expect(lit(0.02)).toBe(0);
  });

  it("reveals the mark rather than showing it at once", async () => {
    const p = logoReveal(brand, { tagline: "Hello", duration: 2 });
    const out = await make("logo", p, "16:9");
    expect(diff(sample(out, 0.05), sample(out, 0.5))).toBeGreaterThan(0.5);
    expect(diff(sample(out, 0.5), sample(out, 1.6))).toBeGreaterThan(0.5);
  });
});
