// A comparison as a real table, the client's own side lit; on a phone
// each row reads on its own with its column's name beside each answer.
import { esc } from '../html.mjs';
import { many, opens, text } from './schema.mjs';
import { head, listOf, opening } from './parts.mjs';
import { picAt, pic } from './parts-media.mjs';

const cellsOf = (line) => line.split('|').map((c) => c.trim());

export default {
  id: 'compare',
  when: 'the same questions are answered for two or more ways of doing a '
    + 'thing, the client\'s own way in the last column',
  not: 'it would name or mock a rival, or a claim in it is not filed',
  copy: '"## " heading, paragraphs, then "- Question | Other | Ours" items; '
    + 'the first item names the columns',
  screen: 'no',
  schema: opens({ columns: many(text, 3), rows: many(many(text, 3), 2) }),
  read(nodes) {
    const o = opening(nodes);
    const lines = o && listOf(o.body)?.map(cellsOf);
    if (!lines || lines.length < 3) return null;
    const [columns, ...rows] = lines;
    return rows.every((r) => r.length === columns.length && r.every(Boolean))
      ? { title: o.title, intro: o.intro, columns, rows } : null;
  },
  shots: (d) => [{ name: d.title,
    say: d.rows.map((r) => r[0]).join('; ') }],
  html(d, p) {
    const th = d.columns.map((c) => `<th role="columnheader" scope="col">${
      esc(c)}</th>`);
    const rows = d.rows.map(([q, ...a]) => `<tr role="row">\n<th `
      + `role="rowheader" scope="row">${esc(q)}</th>\n${a.map((c, i) => '<td '
        + `role="cell" data-h="${esc(d.columns[i + 1])}">${esc(c)}</td>`)
        .join('\n')}\n</tr>`);
    return `${head(d)}\n<div class="bk-vs" style="--cols:${
      d.columns.length}">\n${pic(picAt(p, 0), 'bk-shot')
    }<table class="bk-table" role="table">\n<thead role="rowgroup">\n<tr `
      + `role="row">${th.join('')}</tr>\n</thead>\n<tbody role="rowgroup">`
      + `\n${rows.join('\n')}\n</tbody>\n</table>\n</div>`;
  },
};
