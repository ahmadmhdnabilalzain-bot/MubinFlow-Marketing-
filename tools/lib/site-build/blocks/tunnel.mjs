// A story walked through: each chapter comes forward out of depth to fill
// the frame, then passes the visitor as the next arrives.
import { design, items, told } from './a-kit.mjs';

export default design({
  id: 'tunnel', kind: 'chapters',
  when: 'three or four chapters lead the visitor deeper into one product, '
    + 'and each can be read alone',
  not: 'there are more than five chapters or the text of each is long',
  body: (d) => items(d.chapters, (c) => `<div class="bk-room">\n${
    told(c.title, c.say)}\n</div>`, 'bk-rooms', 'ol'),
});
