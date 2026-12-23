// An opening through a lens: a round iris opens as the section arrives and
// the title stands inside it, the facts set on rings round its rim.
import { design, esc, items } from './a-kit.mjs';

export default design({
  id: 'aperture', kind: 'facts',
  when: 'a page part opens on one strong idea with three or more short '
    + 'facts to hold round it',
  not: 'the facts are long sentences, or a picture should lead',
  body: (d) => '<div class="bk-iris">\n<div class="bk-lens" aria-hidden='
    + '"true"><i></i><i></i><i></i></div>\n'
    + items(d.facts, (f) => esc(f), 'bk-ring') + '\n</div>',
});
