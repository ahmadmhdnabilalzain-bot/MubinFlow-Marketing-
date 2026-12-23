// Features as glass plates in a stack: seen at an angle, the plates draw
// apart as the visitor scrolls, each naming one layer of the offer.
import { design, items, told } from './a-kit.mjs';

export default design({
  id: 'plates', kind: 'tiles',
  when: 'three to five parts sit one on another as layers: base, service, '
    + 'what the customer sees',
  not: 'the parts are not layers, or there are more than five',
  body: (d) => '<div class="bk-rig">\n<div class="bk-glass" aria-hidden='
    + `"true">${d.tiles.map((t, i) => `<i style="--i:${i}"></i>`).join('')
    }</div>\n` + items(d.tiles, (t) => told(t.name, t.say), 'bk-layers', 'ol')
    + '\n</div>',
});
