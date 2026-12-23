// Steps as stations along one track that is pulled sideways; the track is
// a region the keyboard can scroll, and a line fills as it goes.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'steps-track',
  shape: 'pairs',
  min: 4,
  when: 'four or more ordered steps and the page should not grow long',
  not: 'three steps or fewer, or all must be seen at once',
  html: (d) => `<div class="bk-run" tabindex="0" role="region" `
    + `aria-label="${esc(d.title)}">\n<ol>\n${d.items.map((x, i) => `<li>\n`
      + `<span aria-hidden="true">${i + 1}</span>\n<h3>${esc(x.name)
      }</h3>\n<p>${esc(x.say)}</p>\n</li>`).join('\n')}\n</ol>\n</div>`,
});
