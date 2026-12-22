// A bento overview: one leading tile in the client's colour, carrying a
// real screen when there is one, and the rest sized to fill each row.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { chapters, head, img, listOf, opening } from './parts.mjs';
import { titled } from './timeline.mjs';
import { picAt, pic } from './parts-media.mjs';

const tilesOf = (body) => chapters(body)?.map((c) => ({ name: c.title,
  say: c.text.join(' ') })) ?? listOf(body)?.map(titled);

/** The width of each tile in twelfths: a tall lead with two beside it,
 * then rows that always fill. */
export function spans(n) {
  const rest = n - 3;
  const last = rest % 3;
  return Array.from({ length: n }, (_, i) => {
    if (i < 3) return [7, 5, 5][i];
    const from = n - last;
    return i >= from ? 12 / last : 4;
  });
}

export default {
  id: 'bento',
  when: 'four or more parts of one offer, each with a short name, that a '
    + 'visitor should take in at a glance',
  not: 'the parts happen in order, or one of them matters far more than '
    + 'all the rest',
  copy: '"## " heading, paragraphs, then "### " parts or "- Name: what" items',
  screen: 'optional',
  schema: opens({ tiles: many(shape({ name: text, say: text }), 4) }),
  read(nodes) {
    const o = opening(nodes);
    const tiles = o && tilesOf(o.body);
    return tiles?.length >= 4 && tiles.every((t) => t.name)
      ? { title: o.title, intro: o.intro, tiles } : null;
  },
  shots: (d) => d.tiles,
  html(d, p) {
    const wide = spans(d.tiles.length);
    const tiles = d.tiles.map((t, i) => {
      // the lead carries the order's own screen when there is one
      const shot = !i && p.screen ? `<span class="bk-pic bk-own">${
        img(p.screen, t.name)}</span>\n` : pic(picAt(p, i));
      return `<li class="bk-t${i ? '' : ' bk-lead'}${shot ? '' : ' bk-bare-t'
      }" style="--w:${wide[i]
      }">\n${shot}<div class="bk-say">\n<h3>${esc(t.name)}</h3>\n<p>${
        esc(t.say)}</p>\n</div>\n</li>`;
    });
    return `${head(d)}\n<ul class="bk-bento">\n${tiles.join('\n')}\n</ul>`;
  },
};
