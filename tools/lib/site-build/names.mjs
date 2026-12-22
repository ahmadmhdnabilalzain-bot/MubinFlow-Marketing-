// A product name stays on one line where it fits. Where it must break, the
// brand, its dash and the first sector word stay together: no line ends
// or starts with the dash. A browser breaks after a hyphen even before a
// fixed space, so the three stand in one unbroken run.
import { esc } from './html.mjs';

const DASH = ' - ';

/** { run, rest }: the unbroken opening of a name and what may wrap. */
const partsOf = (name) => {
  const [head, ...tail] = String(name).split(DASH);
  if (!tail.length) return undefined;
  const [first, ...rest] = tail.join(DASH).split(' ');
  return { run: esc(`${head}${DASH}${first}`),
    rest: rest.length ? ` ${esc(rest.join(' '))}` : '' };
};

const held = (p) => `<span class="nm">${p.run}</span>${p.rest}`;

/** A name as a title. Marked left to right as one run: hardening
 * isolates each line's words, which an Arabic page would otherwise set
 * in reverse. */
export const nameLines = (name) => {
  const parts = partsOf(name);
  return parts ? `<span dir="ltr">${held(parts)}</span>` : esc(name);
};

// whole elements whose text takes no markup of ours. A question's summary
// is a flex row, where a span would become a column of its own.
const KEEP = '<(script|style|title|option|textarea|summary)\\b'
  + '[\\s\\S]*?</\\2>';
const TOKEN = new RegExp(`(${KEEP})|(<[^>]*>)|([^<]+)`, 'g');

/** The same rule in running text and button labels; tags untouched. */
export function keepNames(html, names) {
  const pairs = [...new Set(names)].filter((n) => partsOf(n))
    .sort((a, b) => b.length - a.length)
    .map((n) => [esc(n), held(partsOf(n))]);
  return html.replace(TOKEN, (all, block, tagName, tag, text) => (text
    ? pairs.reduce((t, [from, to]) => t.replaceAll(from, to), text) : all));
}

/** Every product name the signed copy gives, in both languages. */
export const namesOf = (copy, first) => [
  ...((copy.body ?? copy).firstScreen?.products ?? []),
  ...(first?.groups ?? []).flatMap((g) => Object.values(g.product ?? {}))];
