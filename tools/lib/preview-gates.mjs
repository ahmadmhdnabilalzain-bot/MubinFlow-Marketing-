// The code gates of a concept preview page (LEDGER 4qe), before any
// capture or judge: colours only from the concept's palette, only faces
// the catalogue holds (the browser then checks they load), the signed
// facts of the concept step on the words a visitor reads, no word "AI"
// (4kl), the supplied screens in their own bytes, the page's language,
// and a page that is one static, self-contained file set. Pure but for
// reading the page's folder; the browser check is preview-browser.mjs.
import { signedProblems } from './concept-signed.mjs';
import { producedFaults } from './make-facts.mjs';
import { fontOf } from './preview-fonts.mjs';
import {
  AI_WORD, arabicShare, coloursOf, cssOf, declarations, familiesOf,
  headerLinks,
  localRefs, pageLang, usesFontShorthand, visibleLines,
} from './preview-html.mjs';
import { screenFaults } from './preview-screens.mjs';

const up = (h) => String(h).replace(/^#/, '').toUpperCase();
const flat = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
const ARABIC_LEAD = /arabic[- ]first|leads? with arabic|\brtl\b|right-to-left/i;

/** The language the concept leads with: `ar` or `en`. */
export function leadLang(c) {
  const words = [c.lookAndFeel, c.type?.families, c.heroTreatment,
    c.motion].join(' ');
  return ARABIC_LEAD.test(words) || arabicShare(c.headline) > 0.5
    ? 'ar' : 'en';
}

/** Colours the CSS sets that the concept's palette does not hold. */
export function colourFaults(concept, css) {
  const have = new Set(concept.palette.map(up));
  const bad = new Map();
  for (const { prop, hex } of coloursOf(css)) {
    if (!have.has(hex)) bad.set(hex, prop);
  }
  return [...bad].map(([hex, prop]) => `colour #${hex} (in ${prop}) is not `
    + `in the concept's palette (${[...have].map((h) => `#${h}`).join(' ')});`
    + ' use only the palette');
}

/** Whether a `font-family` rule begins with a generic family. */
const firstIsDefault = (css) => declarations(css)
  .filter(([p]) => p === 'font-family')
  .some(([, v]) => GENERIC_FIRST.test(v.trim()));
const GENERIC_FIRST = new RegExp('^(serif|sans-serif|monospace|cursive|'
  + 'fantasy|system-ui|ui-[a-z-]+)\\b', 'i');

/** Font faults that need no browser: a shorthand that hides a family,
 * a family with no face to load, a default face first, a face the page
 * declares itself. Returns the families that must load. */
export function fontFaults(css) {
  const out = [];
  if (usesFontShorthand(css)) out.push('the `font` shorthand hides the '
    + 'family; set `font-family`');
  if (/@font-face/i.test(css)) out.push('the page declares its own '
    + '@font-face; code adds the faces of the families it names');
  const fams = familiesOf(css);
  if (firstIsDefault(css)) out.push('the first family of a rule is a '
    + 'default face; name a family that loads');
  if (fams.length === 0) out.push('the page sets no font-family');
  return out;
}

/** The families the CSS names, once each (catalogue spelling first). */
export const familiesNamed = (css) => [...new Set(familiesOf(css)
  .filter((f) => !f.generic).map((f) => fontOf(f.name)?.family
    ?? f.name))];

/** Faults from what the browser found: a family whose face did not load
 * (so a default face was drawn), or that no text of the page uses. */
export function loadFaults(probe, families) {
  return families.flatMap((f) => {
    const got = probe?.families?.[f];
    if (got === undefined) return [`the browser did not report the `
      + `family "${f}"`];
    if (got.used === false) return [`the family "${f}" is set but no text `
      + 'of the page uses it; remove it or use it'];
    return got.loaded ? [] : [`the family "${f}" did not load in the `
      + 'browser (document.fonts); a default face was drawn'];
  });
}

const ACTION = /<(?:a|button)\b[^>]*>([\s\S]*?)<\/(?:a|button)>/gi;

/** The page's words as the concept step's own gates read a concept:
 * one layout item for each part (its words and its actions quoted). */
function pseudoConcept(concept, html) {
  const parts = html.split(/(?=<(?:section|header|footer)\b)/i);
  const layout = parts.map((p) => {
    const acts = [...p.matchAll(ACTION)]
      .map((m) => `"${visibleLines(m[1]).join(' ')}"`);
    const head = /^<header/i.test(p) ? `Header: ${headerLinks(p)
      .join(', ')} ` : '';
    return `${head}${visibleLines(p).join(' ')} ${acts.join(' ')}`.trim();
  }).filter(Boolean);
  return { id: concept.id, status: 'approved', layout, heroTreatment: '',
    suite: { how: '' }, pagePicture: { prompt: '' } };
}

/** The signed-fact gates of the concept step, and the word "AI", on the
 * page's visible words. `i`: { concept, html, order, suite, m }. */
export function wordFaults(i) {
  const lines = visibleLines(i.html);
  const text = lines.join('\n');
  const out = [];
  if (AI_WORD.test(text)) out.push('the page says "AI"; our own page '
    + 'copy never uses the word (LEDGER 4kl)');
  const body = { landingConcepts: [pseudoConcept(i.concept, i.html)] };
  out.push(...signedProblems(body, i.order, i.suite)
    .map((p) => p.replace(/^concept [^:]+: /, '')));
  out.push(...producedFaults(i.m, i.order, text));
  const h = flat(i.concept.headline);
  if (!flat(text).includes(h)) out.push('the concept\'s headline is not on '
    + `the page, word for word: "${i.concept.headline}"`);
  return out;
}

/** The page's shape: header, hero, two more sections, static, own
 * files, in the concept's language and direction. */
export function shapeFaults(concept, html, files) {
  const out = [];
  const lead = leadLang(concept);
  const { lang, dir } = pageLang(html);
  if (!/<header\b/i.test(html)) out.push('the page has no <header>');
  if (!/<h1\b/i.test(html)) out.push('the page has no <h1> (the hero)');
  if ((html.match(/<section\b/gi) ?? []).length < 3) out.push('the page '
    + 'has fewer than three <section>s: the hero and the next two');
  if (lang.toLowerCase().split('-')[0] !== lead) out.push(`the concept `
    + `leads with ${lead === 'ar' ? 'Arabic' : 'English'}: <html lang="${
      lead}"> is needed`);
  if (lead === 'ar' && dir !== 'rtl') out.push('an Arabic page is set '
    + 'right to left: <html dir="rtl"> is needed');
  if (/<(script|video|audio|iframe|embed|object)\b|@keyframes/i
    .test(Object.values(files).join('\n'))) out.push('the page is static: '
    + 'no script, film, sound, frame or keyframes (a still of the key '
    + 'move, the reduced-motion look)');
  const net = Object.values(files).join('\n')
    .match(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"')]*/gi) ?? [];
  if (net.length > 0) out.push(`the page loads from the network `
    + `(${net[0]}); it is self-contained`);
  return out;
}

/** Every code fault of a preview page; [] when it stands. `i`:
 * { concept, files, dir, order, suite, screens, m }. */
export function previewFaults(i) {
  const html = i.files['index.html'] ?? '';
  const css = cssOf(i.files);
  if (html === '') return ['the page has no index.html'];
  return [...shapeFaults(i.concept, html, i.files),
    ...colourFaults(i.concept, css), ...fontFaults(css),
    ...wordFaults({ ...i, html }),
    ...screenFaults(localRefs(html), i.dir, i.screens)];
}
