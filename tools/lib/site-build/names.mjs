// A product name breaks only after its dash: "Brand -" over the sector
// words, which stay together. Never a line that starts with the dash.
import { esc } from './html.mjs';

const DASH = ' - ';
const NBSP = '&nbsp;';

const partsOf = (name) => {
  const [head, ...rest] = String(name).split(DASH);
  const together = (t) => esc(t).replaceAll(' ', NBSP);
  return rest.length ? [`${together(head)}${NBSP}-`,
    together(rest.join(DASH))] : undefined;
};

/** A name as a title, always on its two lines. Marked left to right as
 * one run: hardening isolates each line's words, which an Arabic page
 * would otherwise set in reverse. */
export const nameLines = (name) => {
  const parts = partsOf(name);
  return parts ? `<span dir="ltr">${parts.join('<br>')}</span>` : esc(name);
};

// whole elements whose text takes no markup or entities of ours
const KEEP = '<(script|style|title|option|textarea)\\b[\\s\\S]*?</\\2>';
const TOKEN = new RegExp(`(${KEEP})|(<[^>]*>)|([^<]+)`, 'g');

/** The same rule in running text and button labels; tags untouched. */
export function keepNames(html, names) {
  const pairs = [...new Set(names)].filter((n) => partsOf(n))
    .sort((a, b) => b.length - a.length)
    .map((n) => [esc(n), partsOf(n).join(' ')]);
  return html.replace(TOKEN, (all, block, tagName, tag, text) => (text
    ? pairs.reduce((t, [from, to]) => t.replaceAll(from, to), text) : all));
}

/** Every product name the signed copy gives, in both languages. */
export const namesOf = (copy, first) => [
  ...((copy.body ?? copy).firstScreen?.products ?? []),
  ...(first?.groups ?? []).flatMap((g) => Object.values(g.product ?? {}))];
