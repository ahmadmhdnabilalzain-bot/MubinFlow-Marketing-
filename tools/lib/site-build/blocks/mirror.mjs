// The product on polished stone: the screen leans back over its own
// reflection while the camera draws close; facts stand beside it.
import { design, esc, img, items, num } from './a-kit.mjs';

export default design({
  id: 'mirror', kind: 'screen',
  when: 'a premium product or screen should feel physical, with three to '
    + 'five short facts beside it',
  not: 'there is no true picture, or the facts need long explanation',
  body: (d, p) => '<div class="bk-split">\n<figure class="bk-stone">\n<div '
    + `class="bk-lean">\n${img(p.screen, d.title)}\n<div class="bk-echo" `
    + `aria-hidden="true">${img(p.screen, '')}</div>\n</div>\n</figure>\n`
    + items(d.facts, (f, i) => `${num(i)}<span>${esc(f)}</span>`, 'bk-list')
    + '\n</div>',
});
