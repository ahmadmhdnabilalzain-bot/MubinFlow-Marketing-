// The client's own filed lines: the footer and each product's line, in
// both languages, as their site's source holds them. Used word for
// word, never written or translated by us. The source serves an order
// only when its English footer is the order's own filed footer.
import { peopleWordsIn } from './site-people-words.mjs';
import { SOURCE } from '../../docs/briefs/site-v3-client/source.js';

const FOOT = ['made', 'licence', 'copyright'];
const footer = (lang) => FOOT.map((k) => SOURCE[lang].footer[k]);
/** A filed line ends as a sentence does. */
const closed = (line) => (/[.!?؟]$/.test(line) ? line : `${line}.`);

/** True when the order's filed footer is this source's. */
const ours = (f) => {
  const own = f.footer?.lines ?? [];
  return footer('en').every((line) => own.includes(line));
};

export const footerOf = (f) => (ours(f)
  ? { en: footer('en'), ar: footer('ar') } : null);

/** A product's filed line { en, ar }; null where none is filed, and where
 * it reads as people doing what software does: we write that one. */
export function lineOf(f, product) {
  if (!ours(f)) return null;
  const short = String(product).split(' - ').at(-1);
  const [id] = Object.entries(SOURCE.en.sectors)
    .find(([, s]) => s.name === short && s.line) ?? [];
  if (!id) return null;
  const line = { en: closed(SOURCE.en.sectors[id].line),
    ar: closed(SOURCE.ar.sectors[id].line) };
  return Object.values(line).some(peopleWordsIn) ? null : line;
}

/** Every filed line of this order, both languages: the footer and each
 * product's line. */
export function filedTexts(f) {
  const foot = footerOf(f ?? {});
  const lines = (f?.products ?? []).map((p) => lineOf(f, p.name))
    .filter(Boolean);
  return [...(foot ? [...foot.en, ...foot.ar] : []),
    ...lines.flatMap((l) => [l.en, l.ar])];
}
