// Features round a hub: one core in the middle, a thread of light drawn
// from it to each part as the section arrives.
import { design, esc, items, told } from './a-kit.mjs';

export default design({
  id: 'hub', kind: 'tiles', min: 4,
  when: 'four to eight parts all hang from one thing: one desk, one account, '
    + 'one team',
  not: 'the parts stand alone, or happen one after another',
  body: (d) => '<div class="bk-web">\n<div class="bk-core" aria-hidden='
    + `"true"><span>${esc(d.title)}</span></div>\n`
    + items(d.tiles, (t) => told(t.name, t.say), 'bk-spokes') + '\n</div>',
});
