// An opening behind louvres: upright slats turn on their axes as the
// visitor arrives and uncover a lit wall that carries the facts.
import { design, esc, items } from './a-kit.mjs';

export default design({
  id: 'louvres', kind: 'facts',
  when: 'a reveal suits the words: an opening, a launch, a new season, with '
    + 'three or more short facts',
  not: 'the facts must be read at once, or the page already reveals twice',
  body: (d) => '<div class="bk-shut">\n'
    + items(d.facts, (f) => `<span>${esc(f)}</span>`, 'bk-wall')
    + '\n<div class="bk-slats" aria-hidden="true">' + Array.from(
    { length: 9 }, (_, i) => `<i style="--s:${i}"></i>`).join('')
    + '</div>\n</div>',
});
