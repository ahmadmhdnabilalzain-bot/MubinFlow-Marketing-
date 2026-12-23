// Features standing on a tilted floor: the slabs lie flat in perspective
// and rise upright one after another as the visitor comes to them.
import { design, items, shot, told } from './a-kit.mjs';

export default design({
  id: 'floor-tiles', kind: 'tiles', pictured: true,
  when: 'three to six features of equal weight that make one offer',
  not: 'one feature matters far more, or there are more than eight',
  body: (d, p) => '<div class="bk-room">\n' + items(d.tiles, (t, i) => `${
    shot(p, i)}${told(t.name, t.say)}`, 'bk-floor') + '\n</div>',
});
