// A roll of names set very large, each with a solid letter beside it;
// the lines come in from alternate sides as they are read.
import { esc, initial, worded } from './kit-b.mjs';

export default worded({
  id: 'team-roster',
  shape: 'pairs',
  when: 'the names themselves are the thing to show, each with a short role',
  not: 'the items are services or features, or each needs a long text',
  html: (d) => `<ol class="bk-roll">\n${d.items.map((x) => `<li>\n<i `
    + `aria-hidden="true">${initial(x.name)}</i>\n<h3>${esc(x.name)
    }</h3>\n<p>${esc(x.say)}</p>\n</li>`).join('\n')}\n</ol>`,
});
