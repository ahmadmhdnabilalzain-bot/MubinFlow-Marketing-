// A data story: the section's own figures, set very large, each on its
// own line; shares out of a hundred also draw as a measured bar.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { head, listOf, opening } from './parts.mjs';
import { picAt, pic } from './parts-media.mjs';

const D = '0-9٠-٩';
const FIGURE = new RegExp(`^([+\\-]?[${D}][${D}.,٫٬]*\\s?[%٪+×x]?)`
  + '(?:\\s*[:|]\\s*|\\s+)(\\S.*)$');
const western = (s) => s.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632)
  .replace('٫', '.').replace(/[,٬]/g, '');

/** A share out of a hundred as a number, else null. */
export function share(value) {
  if (!/[%٪]/.test(value)) return null;
  const n = Number.parseFloat(western(value));
  return n >= 0 && n <= 100 ? n : null;
}

export default {
  id: 'figures',
  when: 'the section\'s list items each open with a filed figure (a count, '
    + 'a share, a time) and the figures are the point',
  not: 'the numbers are steps, prices or dates, or there is only one',
  copy: '"## " heading, optional paragraphs, then "- 40% of …" items',
  screen: 'no',
  schema: opens({ items: many(shape({ value: text, label: text }), 2) }),
  read(nodes) {
    const o = opening(nodes);
    const list = o && listOf(o.body);
    const items = list?.map((t) => FIGURE.exec(t))
      .map((m) => m && { value: m[1], label: m[2] });
    return items?.length >= 2 && items.every(Boolean)
      ? { title: o.title, intro: o.intro, items } : null;
  },
  shots: (d) => d.items.map((x) => ({ name: x.value, say: x.label })),
  html(d, p) {
    const rows = d.items.map((x, i) => {
      const n = share(x.value);
      return `<li${n === null ? '' : ` style="--v:${n / 100}"`}>\n`
        + `${pic(picAt(p, i))}<span class="bk-num"><bdi>${esc(x.value)
        }</bdi></span>\n<span class="bk-label">${esc(x.label)}</span>\n${
          n === null ? '' : '<span class="bk-track" aria-hidden="true">'
          + '<i></i></span>\n'}</li>`;
    });
    return `${head(d)}\n<ul class="bk-rows">\n${rows.join('\n')}\n</ul>`;
  },
};
