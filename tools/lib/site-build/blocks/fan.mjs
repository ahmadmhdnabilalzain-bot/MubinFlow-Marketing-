// A gallery held like a hand of cards: the cards spread into an arc as the
// section arrives, and the one in focus lifts out.
import { design, items, shot, told } from './a-kit.mjs';

export default design({
  id: 'fan', kind: 'tiles', pictured: true,
  when: 'three to five offers or pieces that are a set: packages of work, '
    + 'collections, menus',
  not: 'there are more than five, or each needs a long text',
  body: (d, p) => items(d.tiles, (t, i) => `<div class="bk-hand" `
    + `tabindex="0">\n${shot(p, i)}${told(t.name, t.say)}\n</div>`, 'bk-fan'),
});
