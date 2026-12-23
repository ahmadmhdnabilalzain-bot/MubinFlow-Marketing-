// A comparison face to face: for each question the two answers slide in
// from opposite sides and meet at the middle, ours standing forward.
import { design, esc, items } from './a-kit.mjs';

const side = (name, a, cls) => `<p class="${cls}"><span>${esc(name)}</span>`
  + `${esc(a)}</p>`;

export default design({
  id: 'faceoff', kind: 'table', min: 3,
  when: 'two ways of doing a thing are answered question by question',
  not: 'there are three ways or more, or a claim in it is not filed',
  body: (d) => items(d.rows.map((r) => [r[0], r[1], r.at(-1)]),
    ([q, a, b]) => `<h3>${esc(q)}</h3>\n<div class="bk-pair">\n${
      side(d.columns[1], a, 'bk-them')}\n${side(d.columns.at(-1), b,
        'bk-us')}\n</div>`, 'bk-duel', 'ol'),
});
