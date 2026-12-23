// Every filed quote on one wall that lies back in space and stands up to
// face the reader as they arrive.
import { esc, quoted, who } from './kit-b.mjs';

export default quoted({
  id: 'proof-plane',
  min: 3,
  when: 'three or more filed quotes and their number is the point',
  not: 'fewer than three, or one quote should lead',
  html: (d) => `<div class="bk-plane">\n<div class="bk-wall">\n${d.quotes
    .map((q) => `<figure>\n<blockquote><p>${esc(q.quote)
    }</p></blockquote>\n${who(q)}\n</figure>`).join('\n')}\n</div>\n</div>`,
});
