// Steps come out of the distance one after another and hold the screen:
// each is a whole frame, the one before it sinking behind.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'steps-tunnel',
  shape: 'chapters',
  min: 3,
  when: 'a few ordered stages, each with a paragraph worth a full screen',
  not: 'one-line steps, or more than six stages',
  fits: (items) => items.length <= 6,
  html: (d) => `<ol class="bk-deep">\n${d.items.map((x, i) => `<li style=`
    + `"--i:${i}">\n<div>\n<span aria-hidden="true">${i + 1} / ${
      d.items.length}</span>\n<h3>${esc(x.name)}</h3>\n<p>${esc(x.say)
    }</p>\n</div>\n</li>`).join('\n')}\n</ol>`,
});
