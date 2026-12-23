// The product on a plinth: the screen stands on a lit round base and turns
// to face the visitor, the facts set round its foot.
import { design, esc, img, items } from './a-kit.mjs';

export default design({
  id: 'plinth', kind: 'screen',
  when: 'one true screen or product picture deserves to be shown as an '
    + 'object, with three or more short facts',
  not: 'there is no true picture, or it was shown already on the page',
  body: (d, p) => '<figure class="bk-scene">\n<div class="bk-turn">\n'
    + `${img(p.screen, d.title)}\n</div>\n<i class="bk-disc" aria-hidden=`
    + '"true"></i>\n</figure>\n' + items(d.facts, (f) => esc(f), 'bk-feet'),
});
