// What the maker may ask of a post's design (LEDGER 4vy, cap map group
// social-static): a family, a headline with emphasis runs, a look on
// the picture, overlay layers, a trend layout, platform sizes, a variant
// matrix, a loop and a person kept across the set. The spec is checked
// here, in words, before anything is drawn; a fault goes back to the
// writer as a reason. Nothing here draws: social-design.mjs does.
import { createHash } from 'node:crypto';
import { sceneFaults, DRESS } from './social-people.mjs';
import { MIN_AGE } from './people-age.mjs';
import { languagesOf } from './social-languages.mjs';

const T = new URL('../../packages/social-templates/src/index.ts',
  import.meta.url).href;
const E = new URL('../../packages/image-effects/src/index.ts',
  import.meta.url).href;
export const SHAPES = ['4:5', '1:1'];
export const SIZES = ['1:1', '4:5', '1.91:1', '2:3', '16:9', '4:3'];
export const TREND = ['caption', 'grid'];
export const LANGS = ['en', 'ar'];

let cache;
/** The libraries the spec is checked against, loaded once. */
export async function libs() {
  if (!cache) {
    const [t, e] = await Promise.all([import(T), import(E)]);
    cache = { t, looks: Object.keys(e.MARKETING_PRESETS) };
  }
  return cache;
}

/** The family a post may use for this order, or why not: a family on
 * the floor's hold is refused to a client; a studio proof (the wiring's
 * own flag, never the client's or the maker's) reaches it. */
export function familyFault(t, id, proof) {
  const f = t.MARKETING_FAMILIES.find((x) => x.id === id);
  if (!f) return `family "${id}" is not one of ${t.MARKETING_FAMILIES
    .map((x) => x.id).join(', ')}`;
  const held = t.MARKETING_HELD_FAMILIES[id];
  return held && !proof ? `family "${id}" is held (${held}); leave the `
    + 'family out and the post stays a plain picture' : '';
}

function copyFaults(t, c, lang, out, at = `copy.${lang}`) {
  const L = t.MARKETING_LIMITS;
  if (!c || typeof c.headline !== 'string' || !c.headline.trim()) {
    out.push(`${at}.headline is missing`);
    return;
  }
  for (const k of Object.keys(L)) {
    const v = c[k];
    if (v === undefined) continue;
    const n = [...(k === 'headline' ? t.marketingVisibleOf(v) : v)].length;
    if (n > L[k]) out.push(`${at}.${k} is ${n} characters, the `
      + `limit is ${L[k]}`);
  }
}

/** A design as the writer gave it, in the one shape the step draws: a
 * line given by language is drawn in the main one, accent words are
 * words or positions (anything else is ignored). */
export function normaliseDesign(d, languages = languagesOf()) {
  if (!d || typeof d !== 'object') return d;
  const [main] = languages;
  const en = (x) => typeof x === 'string' ? x : x?.[main];
  const out = { ...d };
  if (d.loop) {
    const aw = Array.isArray(d.loop.accentWords) ? d.loop.accentWords
      : Array.isArray(d.loop.accentWords?.[main]) ? d.loop.accentWords[main]
        : [];
    out.loop = { line: en(d.loop.line), accentWords: aw.filter((x) =>
      typeof x === 'number' || typeof x === 'string') };
  }
  if (d.variants) out.variants = { ...d.variants,
    hooks: (d.variants.hooks ?? []).map(en).filter(Boolean),
    ctas: (d.variants.ctas ?? []).map(en).filter(Boolean) };
  return out;
}

/** The faults of a design spec, in words; [] when it may be drawn.
 * `proof` is the wiring's studio-proof flag. */
export async function designFaults(d, { proof = false,
  languages = languagesOf() } = {}) {
  const { t, looks } = await libs();
  const out = [];
  if (!d || typeof d !== 'object') return ['design is not an object'];
  if (d.family) {
    const f = familyFault(t, d.family, proof);
    if (f) out.push(f);
  }
  if (d.shape && !SHAPES.includes(d.shape)) out.push(`shape ${d.shape} `
    + `is not one of ${SHAPES.join(', ')}`);
  for (const l of languages) copyFaults(t, d.copy?.[l], l, out);
  if (d.look && !looks.includes(d.look)) out.push(`look "${d.look}" is `
    + 'not in the image-effects set');
  for (const o of d.overlay ?? []) {
    if (!t.MARKETING_OVERLAY_LAYERS.includes(o.layer)) out.push(
      `overlay layer "${o.layer}" is not one of ${t
        .MARKETING_OVERLAY_LAYERS.join(', ')}`);
    if (!t.MARKETING_OVERLAY_ANCHORS.includes(o.anchor)) out.push(
      `overlay anchor "${o.anchor}" is not one of ${t
        .MARKETING_OVERLAY_ANCHORS.join(', ')}`);
  }
  if (d.trend) trendFaults(t, d, languages, out);
  for (const s of d.sizes ?? []) if (!SIZES.includes(s)) out.push(
    `size ${s} is not one of ${SIZES.join(', ')}`);
  if (d.variants) variantFaults(t, d, proof, out);
  if (d.people) peopleFaults(d, out);
  if (d.slides) slideFaults(t, d, languages, out);
  if (d.trend && (d.family || d.variants || d.loop || d.overlay?.length)) {
    out.push('a trend post is its own layout: leave out family, '
      + 'variants, loop and overlay');
  }
  return out;
}

// the frames after the cover of a carousel; a set is 2 to 10 slides
function slideFaults(t, d, langs, out) {
  if (!Array.isArray(d.slides) || !d.slides.length || d.slides.length > 9) {
    out.push('design.slides holds one to nine frames after the cover');
    return;
  }
  d.slides.forEach((s, i) => { for (const l of langs) copyFaults(t,
    s?.[l], l, out, `slides[${i}].${l}`); });
  const extra = ['trend', 'variants', 'loop', 'sizes'].filter((k) => d[k]);
  if (d.overlay?.length) extra.push('overlay');
  if (extra.length) out.push(`a carousel takes no ${extra.join(', ')}`);
}

/** Whether a client can be given any family at all today. */
export async function familyOffered(proof) {
  const { t } = await libs();
  return t.MARKETING_FAMILIES.some((f) => !familyFault(t, f.id, proof));
}

function trendFaults(t, d, langs, out) {
  const tr = d.trend;
  if (!TREND.includes(tr.format)) out.push('trend.format is '
    + `caption or grid, not ${tr.format}`);
  if (tr.format === 'grid') for (const l of langs) {
    if (tr.labels?.[l]?.length !== 4) out.push(`a trend grid has exactly `
      + `four ${l} labels`);
  }
  const brand = { name: 'x', colours: { ground: '#ffffff', ink: '#000000',
    accent: '#aa0000' } };
  const words = [...langs.map((l) => d.copy?.[l]?.headline),
    ...langs.flatMap((l) => [tr.reply?.[l], ...(tr.labels?.[l] ?? [])])]
    .filter(Boolean);
  for (const w of words) if (t.marketingRealNameIn(w, { brand,
    ...(tr.allowNames ? { allowNames: tr.allowNames } : {}) })) out.push(
    `a trend post never names a real person ("${w}"); a place or `
    + 'product is listed in trend.allowNames');
}

function variantFaults(t, d, proof, out) {
  const v = d.variants;
  if (!v.hooks?.length || !v.ctas?.length) out.push('variants need at '
    + 'least one hook and one call to action');
  for (const f of v.families ?? []) {
    const x = familyFault(t, f, proof);
    if (x) out.push(x);
  }
}

function peopleFaults(d, out) {
  const all = [['people', d.people], ...(d.slides ?? []).map((s, i) =>
    [`slides[${i}].people`, s?.people])];
  for (const [at, p] of all) {
    if (!p) continue;
    if (p.dress && !(p.dress in DRESS)) out.push(`${at}.dress is one of ${
      Object.keys(DRESS).join(', ')}`);
    if (p.sex && !['man', 'woman'].includes(p.sex)) out.push(
      `${at}.sex is man or woman`);
    if (p.age !== undefined && !(Number.isInteger(p.age) && p.age >= MIN_AGE
      && p.age <= 100)) out.push(`${at}.age is a whole number from ${
      MIN_AGE}: adults only`);
  }
}

/** Why a people scene is refused, or []. */
export const sceneProblems = (scene) => sceneFaults(scene);

/** A brand for a business no kit was given for: one of six palettes
 * that read (4.5:1), picked by the business name and always the same. */
const PALETTES = [
  ['#fbf4e8', '#2a1b12', '#a8431a'], ['#f4efe6', '#1f2a24', '#2f6b4f'],
  ['#fdf6f0', '#2b2033', '#8a3a6b'], ['#f2f5f7', '#16232e', '#1b5e8c'],
  ['#faf3dc', '#2e2410', '#8a5a00'], ['#f6f1ee', '#2a1a1a', '#9c2f2f'],
];
export function defaultBrand(name) {
  const h = createHash('sha256').update(name).digest();
  const [ground, ink, accent] = PALETTES[h[0] % PALETTES.length];
  return { name, colours: { ground, ink, accent } };
}
