// Desk name plates: each person or team a folded plate standing in
// space, tipping up to face the reader.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'team-plates',
  shape: 'pairs',
  when: 'the people or desks a visitor will deal with, each with a role',
  not: 'the items are services or features',
  html: (d) => `<ul class="bk-desk">\n${d.items.map((x) => `<li>\n<div `
    + `class="bk-plate">\n<h3>${esc(x.name)}</h3>\n</div>\n<p>${esc(x.say)
    }</p>\n</li>`).join('\n')}\n</ul>`,
});
