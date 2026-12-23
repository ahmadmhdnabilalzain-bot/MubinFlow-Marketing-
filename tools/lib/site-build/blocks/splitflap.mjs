// A story with a great numeral that turns over like a departure board: the
// number holds its place while each chapter passes beside it.
import { design, items, told } from './a-kit.mjs';

export default design({
  id: 'splitflap', kind: 'chapters',
  when: 'the order of three or more steps matters and the count itself is '
    + 'part of the message',
  not: 'there is no order, or the chapters are very short lines',
  body: (d) => items(d.chapters, (c, i) => `<b class="bk-flap" aria-hidden=`
    + `"true"><i>${i + 1}</i></b>\n<div class="bk-say">\n${told(c.title,
      c.say)}\n</div>`, 'bk-board', 'ol'),
});
