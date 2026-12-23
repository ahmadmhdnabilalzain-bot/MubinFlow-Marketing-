// The default corpus holds every glyph everyday UAE copy shapes to:
// lam with each alef, vowel marks, and the tatweel.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { defaultCorpus, hbShaper, shapeIds } from "../src/msdf-atlas";

const FONT = new Uint8Array(readFileSync(new URL(
  "../../brand-kit/fonts/NotoSansArabic-Regular.ttf", import.meta.url)));
const shaper = hbShaper(FONT);
const held = new Set(shapeIds(FONT, defaultCorpus()));

const COPY = ["الإمارات", "الأول", "الآن", "بالأمس", "بالإضافة", "للآباء",
  "شكرًا", "أهلاً وسهلاً", "مجانًا", "كلُّ يومٍ", "عرْض", "جـديد"];

describe("the default atlas corpus", () => {
  it.each(COPY)("holds every glyph of %s", (text) => {
    const missing = shaper.shape(text, true).filter((g) => !held.has(g.gid));
    expect(missing).toEqual([]);
  });
});
