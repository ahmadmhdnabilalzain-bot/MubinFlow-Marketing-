// A product name moves to the next line whole where it fits a line. Where
// it is wider than its box it breaks once, after the " - ": the brand and
// its dash, then the product's words. Both parts are boxes of their own,
// so no other break is taken first (".nm" in base.css).
import { esc } from './html.mjs';

const DASH = ' - ';
const ARABIC = /[\u0600-\u06FF]/;

/** The name as its two held parts; undefined for a name with no dash. */
const held = (name) => {
  const [head, ...tail] = String(name).split(DASH);
  if (!tail.length) return undefined;
  // a Latin name reads left to right inside an Arabic line
  const dir = ARABIC.test(name) ? '' : ' dir="ltr"';
  return `<span class="nm"${dir}><span>${esc(head)} -</span> <span>${
    esc(tail.join(DASH))}</span></span>`;
};

/** A name as a title. Marked left to right as one run: hardening
 * isolates each line's words, which an Arabic page would otherwise set
 * in reverse. */
export const nameLines = (name) => {
  const parts = held(name);
  return parts ? `<span dir="ltr">${parts}</span>` : esc(name);
};

// whole elements whose text takes no markup of ours. A question's summary
// is a flex row, where a span would become a column of its own.
const KEEP = '<(script|style|title|option|textarea|summary)\\b'
  + '[\\s\\S]*?</\\2>';
const TOKEN = new RegExp(`(${KEEP})|(<[^>]*>)|([^<]+)`, 'g');

/** The same rule in running text and button labels; tags untouched. */
export function keepNames(html, names) {
  const pairs = [...new Set(names)].filter((n) => held(n))
    .sort((a, b) => b.length - a.length)
    .map((n) => [esc(n), held(n)]);
  const names1 = pairs.length ? new RegExp(pairs.map(([from]) => from
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g') : null;
  const to = new Map(pairs);
  return html.replace(TOKEN, (all, block, tagName, tag, text) => (
    text && names1 ? text.replace(names1, (m) => to.get(m)) : all));
}

/** Every product name the signed copy gives, in both languages. */
export const namesOf = (copy, first) => [
  ...((copy.body ?? copy).firstScreen?.products ?? []),
  ...(first?.groups ?? []).flatMap((g) => Object.values(g.product ?? {}))];
