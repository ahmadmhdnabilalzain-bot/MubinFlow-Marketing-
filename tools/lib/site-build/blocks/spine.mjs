// A story on a spine: a light runs down the middle and each chapter swings
// out from it on a hinge, left then right.
import { design, items, num, told } from './a-kit.mjs';

export default design({
  id: 'spine', kind: 'chapters',
  when: 'three or more chapters mark a history, a method or a route from '
    + 'first to last',
  not: 'the chapters have no order, or each needs its own large picture',
  body: (d) => '<div class="bk-spine">\n<i class="bk-light" aria-hidden='
    + '"true"></i>\n' + items(d.chapters, (c, i) => `<div class="bk-leaf">\n${
      num(i)}${told(c.title, c.say)}\n</div>`, 'bk-nodes', 'ol') + '\n</div>',
});
