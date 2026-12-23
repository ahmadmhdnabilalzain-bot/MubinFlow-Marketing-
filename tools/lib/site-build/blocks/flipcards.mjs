// A comparison on cards that turn over: each card shows the other way and
// flips to ours as it rises up the screen; still, both sides are printed.
import { design, esc, items } from './a-kit.mjs';

export default design({
  id: 'flipcards', kind: 'table', min: 3,
  when: 'three to six short questions where the change from the other way to '
    + 'ours is the point',
  not: 'the answers are long, or more than two ways are compared',
  body: (d) => items(d.rows, (r) => `<h3>${esc(r[0])}</h3>\n<div class=`
    + `"bk-flip">\n<p class="bk-front"><span>${esc(d.columns[1])}</span>${
      esc(r[1])}</p>\n<p class="bk-back"><span>${esc(d.columns.at(-1))
    }</span>${esc(r.at(-1))}</p>\n</div>`, 'bk-cards'),
});
