// An opening on a horizon: light rises behind a skyline line and the facts
// stand on the ground before it, each one nearer than the last.
import { design, esc, items, num } from './a-kit.mjs';

export default design({
  id: 'horizon', kind: 'facts',
  when: 'the words are about a start, a place or a way ahead, with three to '
    + 'five short facts in order of weight',
  not: 'there are many facts, or they are all equal and unordered',
  body: (d) => '<div class="bk-land">\n<div class="bk-sun" aria-hidden='
    + '"true"></div>\n' + items(d.facts, (f, i) => num(i)
    + `<span>${esc(f)}</span>`, 'bk-ground') + '\n</div>',
});
