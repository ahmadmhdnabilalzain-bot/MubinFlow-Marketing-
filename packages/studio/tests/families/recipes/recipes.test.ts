// The recipe pieces: each one validates in a composition, in English
// and in Arabic, and refuses what its base refuses. Their rendered
// checks (safe zone, contrast, repeatable frames) run on every case of
// the family in tests/rendered.test.ts.
import { describe, expect, it } from 'vitest';
import { FAMILIES } from '../../../src/families';
import { validateComposition } from '../../../src/validate';

const recipes = FAMILIES.find((f) => f.id === 'recipes');
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const font = (lang: string, file: string, scale: number) => ({
  id: `f-${lang}`, lang, weight: 400, file: `assets/fonts/${file}`,
  scale });

function composition(component: string, props: object, to = 89) {
  return { canvas: { width: 1080, height: 1920, fps: 30, frames: 120 },
    safe: SAFE,
    fonts: [font('en', 'IBMPlexSans-Regular.woff2', 1),
      font('ar', 'IBMPlexSansArabic-Regular.woff2', 1.17)],
    sources: [], cues: [],
    tracks: [{ id: 't', clips: [{ id: 'c', component, from: 0, to,
      layer: 5, props }] }] };
}

describe('the recipes family', () => {
  it('has at least eight recipes, each in English and in Arabic', () => {
    expect(recipes?.components.length).toBeGreaterThanOrEqual(8);
    for (const c of recipes?.components ?? []) {
      const mine = recipes?.cases.filter((k) => k.component === c.meta.id);
      expect(mine?.length, c.meta.id).toBeGreaterThanOrEqual(1);
      expect(c.meta.id.startsWith('recipe-')).toBe(true);
    }
    const ar = (recipes?.cases ?? []).filter((k) => /\bar\b/.test(k.name)
      || k.name === 'bilingual line');
    expect(new Set(ar.map((k) => k.component)).size)
      .toBe(recipes?.components.length);
  });

  it('validates every worked example and every case', () => {
    for (const c of recipes?.components ?? []) {
      const e = c.meta.example;
      const v = validateComposition(composition(c.meta.id, e.props, e.to));
      expect(v.ok, `${c.meta.id}: ${JSON.stringify(v)}`).toBe(true);
    }
    for (const k of recipes?.cases ?? []) {
      const v = validateComposition(composition(k.component, k.props,
        k.length - 1));
      expect(v.ok, `${k.name}: ${JSON.stringify(v)}`).toBe(true);
    }
  });

  it('refuses what the base refuses, with a reason', () => {
    const v = validateComposition(composition('recipe-price-count',
      { to: 450, currency: { text: 'AED', lang: 'en' } }, 20));
    expect(v.ok).toBe(false);
    expect(JSON.stringify(v)).toContain('duration');
  });
});
