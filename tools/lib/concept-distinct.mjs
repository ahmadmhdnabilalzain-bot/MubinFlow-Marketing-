// The distinctness gate (LEDGER 4rf, owner: "concepts should be totally
// different from each other, so its not a matter of just changing the
// layout or font or colors, it should be literally totally different").
// Each approved concept fills a `distinct` record: its name (the idea,
// not a label), the big idea, the story it tells, the page structure,
// the visual world, the hero device, the palette family and one line on
// how it differs from the other four. Any two concepts that share an
// idea, a structure, a visual world or a hero device are one concept
// twice, however the layout, font or colour changes. Pure: no model.
import { norm, overlap } from './concept-breadth.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** What a concept's world is made of: one value of each, chosen from
 * these lists so that "the same" is never a matter of wording. Each list
 * holds more than ten, so a second set of five can differ from the
 * first in all of them (LEDGER 4rf). */
export const VISUAL_WORLDS = ['photography', 'illustration', 'type-led',
  '3d', 'motion-led', 'data-ui', 'collage', 'editorial-print',
  'generative-abstract', 'film', 'architectural', 'hand-drawn',
  'product-macro', 'pixel-retro'];
export const STRUCTURES = ['single-screen', 'long-scroll-story',
  'split-screen', 'horizontal-gallery', 'product-tour',
  'interactive-tool', 'chaptered-sections', 'grid-index',
  'full-bleed-sections', 'stacked-cards', 'timeline', 'editorial-spreads',
  'dashboard-first', 'conversation'];
export const HERO_DEVICES = ['photograph', 'illustration', 'headline-only',
  '3d-object', 'looping-motion', 'live-product-ui', 'video',
  'interactive-demo', 'map-or-diagram', 'collage', 'cinemagraph',
  'typographic-wall', 'scroll-scene', 'cutout-portrait'];
const PALETTE_KINDS = ['warm', 'cool', 'mono', 'dark-neon',
  'earthy', 'pastel', 'high-contrast', 'brand-led'];
/** Two ideas or stories sharing this share of their words are one. */
export const IDEA_SAME = 0.5;
export const DIFFERS_MIN_WORDS = 5;

/** The rule, as the makers are told it up front. */
export const DISTINCT_NOTE = 'Distinctness rule (owner, LEDGER 4rf): the '
  + 'five concepts are totally different from one another in big idea, '
  + 'story, page structure and visual world (photography against '
  + 'illustration against type-led against 3D against motion-led, and '
  + 'so on), never the same page with another layout, font or colour. '
  + 'Name each concept by its idea. Fill `distinct` on each: {name, '
  + 'idea, story, structure (one of ' + STRUCTURES.join(', ')
  + '), visualWorld (one of ' + VISUAL_WORLDS.join(', ') + '), '
  + 'heroDevice (one of ' + HERO_DEVICES.join(', ') + '), paletteFamily '
  + '(one of ' + PALETTE_KINDS.join(', ') + '), differsFrom (one line: '
  + 'how this differs from the other four)}. No two concepts share an '
  + 'idea, a structure, a visual world or a hero device; code refuses '
  + 'the set and the concept is remade.';

const ENUMS = [['structure', STRUCTURES], ['visualWorld', VISUAL_WORLDS],
  ['heroDevice', HERO_DEVICES], ['paletteFamily', PALETTE_KINDS]];
const TEXTS = ['name', 'idea', 'story', 'differsFrom'];

/** Why one concept's `distinct` record is not whole; [] when it is. */
export function recordProblems(c) {
  const at = `concept ${c.id}`;
  const d = c.distinct;
  if (!d || typeof d !== 'object') {
    return [`${at}: no \`distinct\` record (idea, structure, visual `
      + 'world, hero device, palette family); five concepts differ in '
      + 'more than layout, font and colour'];
  }
  const out = [];
  for (const k of TEXTS) {
    if (norm(d[k]) === '') out.push(`${at}: distinct.${k} is empty`);
  }
  if (norm(d.differsFrom).split(' ').filter(Boolean).length
    < DIFFERS_MIN_WORDS) {
    out.push(`${at}: distinct.differsFrom says in one line how it `
      + 'differs from the other four');
  }
  for (const [k, ok] of ENUMS) {
    if (!ok.includes(d[k])) {
      out.push(`${at}: distinct.${k} "${d[k] ?? ''}" is not one of `
        + ok.join(', '));
    }
  }
  return out;
}

const sameText = (x, y) => norm(x) !== '' && (norm(x) === norm(y)
  || overlap(x, y) >= IDEA_SAME);
const NAMES = { idea: 'big idea', story: 'story' };

/** Why two concepts are one concept twice: the same idea or story, or
 * the same structure, visual world or hero device. [] when they differ
 * in all. `a`, `b`: concepts (or their `distinct` records). */
export function pairProblems(a, b) {
  const x = a.distinct ?? {};
  const y = b.distinct ?? {};
  const out = [];
  for (const k of ['name', 'idea', 'story']) {
    if (sameText(x[k], y[k])) out.push(`share the ${NAMES[k] ?? k} `
      + `"${norm(x[k])}"`);
  }
  for (const [k] of ENUMS.slice(0, 3)) {
    if (x[k] !== undefined && x[k] === y[k]) {
      out.push(`share the ${k.replace(/([A-Z])/g, ' $1').toLowerCase()} `
        + `"${x[k]}"`);
    }
  }
  return out;
}

const pairs = (items) => items.flatMap((a, i) => items.slice(i + 1)
  .map((b) => [a, b]));

/** Why the set is not five different concepts; [] when it is. Pairs
 * are named by concept id. `earlier`: concepts of an earlier set the
 * client turned down (4rf: one more set of five), each also compared
 * with every one of these. */
export function distinctProblems(approved, earlier = [], adjusted = []) {
  const out = approved.flatMap(recordProblems);
  // an adjusted concept is not compared again (LEDGER 4rq): distinctness
  // is between sets, not within an adjustment
  const ready = approved.filter((c) => recordProblems(c).length === 0
    && !adjusted.includes(c.id));
  const tell = (a, b, p) => out.push(`concepts ${a.id}, ${b.id}: ${
    p.join('; ')}: five concepts are totally different, not one `
    + 'concept in another layout, font or colour');
  for (const [a, b] of pairs(ready)) {
    const p = pairProblems(a, b);
    if (p.length > 0) tell(a, b, p);
  }
  for (const a of ready) {
    for (const b of earlier.filter((e) => recordProblems(e).length === 0
      && !adjusted.includes(e.id))) {
      const p = pairProblems(a, b);
      if (p.length > 0) tell(a, { id: `${b.id} (the first set)` }, p);
    }
  }
  return out;
}
