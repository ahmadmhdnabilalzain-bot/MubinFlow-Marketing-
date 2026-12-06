import path from 'node:path';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkGlyphs } from '../src/prepare';
import { drawn, glyphTest } from '../src/glyphs';
import { validateComposition } from '../src/validate';
import { composition } from './helpers';

const ROOT = path.resolve(import.meta.dirname, '..');
const AR = path.join(ROOT, 'assets/fonts/IBMPlexSansArabic-Bold.woff2');
const EN = path.join(ROOT, 'assets/fonts/IBMPlexSans-Bold.woff2');
const have = fs.existsSync(AR) && fs.existsSync(EN);
if (!have) console.warn('glyph tests skipped: fonts not fetched (pnpm assets)');

describe('which characters are drawn', () => {
  it('ignores spaces, breaks and direction marks', () => {
    expect(drawn('a b\n‏c')).toEqual([97, 98, 99]);
  });
});

describe.skipIf(!have)('font coverage, read from the font file', () => {
  it('knows Arabic letters, digits and Latin in the Arabic font', () => {
    const has = glyphTest(AR);
    for (const ch of 'بصُنعتببطء٠٩٬') {
      expect(has(ch.codePointAt(0) as number)).toBe(true);
    }
    expect(has(0x6f22)).toBe(false); // a Han character
  });

  it('knows Latin letters and not Arabic in the Latin font', () => {
    const has = glyphTest(EN);
    expect(has(0x41)).toBe(true);
    expect(has(0x0628)).toBe(false);
  });

  function comp(text: string, lang: string): ReturnType<typeof validate> {
    return validate(text, lang);
  }
  function validate(text: string, lang: string) {
    const raw = composition([{ id: 'h', component: 'headline', from: 0,
      to: 89, props: { text: { text, lang } } }]) as
      { fonts: { file: string }[] };
    raw.fonts.forEach((f, i) => {
      f.file = i < 2 ? EN : AR;
    });
    const v = validateComposition(raw);
    if (!v.ok) throw new Error('invalid');
    return v.composition;
  }

  it('lets text through when every glyph exists', () => {
    expect(() => checkGlyphs(comp('Hello', 'en'), ROOT)).not.toThrow();
    expect(() => checkGlyphs(comp('صُنعت ببطء', 'ar'), ROOT)).not.toThrow();
  });

  it('refuses text a font cannot draw, naming the character', () => {
    expect(() => checkGlyphs(comp('Hi 漢', 'en'), ROOT))
      .toThrow(/no glyph in the "en" fonts for: 漢 U\+6F22/);
    expect(() => checkGlyphs(comp('مرحبا漢', 'ar'), ROOT))
      .toThrow(/fall back to another font/);
  });
});
