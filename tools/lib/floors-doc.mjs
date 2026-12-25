// The floors reports: one section each, entries grouped by reason.
import { namesGone } from './gone-names.mjs';

/** The line at the top of every part. */
export const UNNAMED = 'A removed seat is not named: "removed seat" and the '
  + "page's number.";

/** `text` as written; where the finder of removed seats reads a name in it,
 * "removed seat" and `n`, the page's number in that seat's list. */
export const unnamed = (text, n) => (namesGone(text, '')
  ? `removed seat${n ? ` ${n}` : ''}` : text);

/** A reason that speaks of its pack, with the pack's name left out too. */
export const unnamedWhy = (why, pack, n) => unnamed(
  why.replaceAll(pack, unnamed(pack, n)), n);
export const wrap = (text, pad = '') => text.split(' ').reduce((lines, w) => {
  const last = lines.at(-1);
  if (last !== undefined && `${last} ${w}`.length <= 78) {
    lines[lines.length - 1] = `${last} ${w}`;
  } else lines.push(`${lines.length ? pad : ''}${w}`);
  return lines;
}, []).join('\n');

export function section(title, gone) {
  const by = new Map();
  for (const g of gone) {
    const why = g.why && unnamed(g.why);
    by.set(why, [...(by.get(why) ?? []), unnamed(g.id)]);
  }
  const rows = [...by].map(([w, ids]) => wrap(
    `- ${w}: ${ids.map((i) => i.replace(/:$/, '')).join(', ')}`, '  '));
  return `${wrap(`## ${unnamed(title)}`, '  ')}\n\n`
    + `${rows.join('\n') || '- every question is still asked, moved'}\n`;
}

export function parts(sections, size = 260) {
  return sections.reduce((out, s) => {
    const n = s.split('\n').length;
    if (!out.length || out.at(-1).n + n > size) out.push({ n: 0, text: [] });
    out.at(-1).text.push(s);
    out.at(-1).n += n;
    return out;
  }, []).map((p) => p.text.join('\n'));
}
