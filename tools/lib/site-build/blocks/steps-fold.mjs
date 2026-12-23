// A process as a folded leaflet standing in space: each step a panel on
// its own crease; the leaflet opens flat as the visitor reaches it.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'steps-fold',
  shape: 'pairs',
  min: 3,
  max: 5,
  when: 'three to five ordered steps, each named and short',
  not: 'more than five steps, or items with no order',
  html: (d) => `<ol class="bk-leaf" style="--n:${d.items.length}">\n${
    d.items.map((x, i) => `<li>\n<span class="bk-no" aria-hidden="true">${
      i + 1}</span>\n<h3>${esc(x.name)}</h3>\n<p>${esc(x.say)}</p>\n</li>`)
      .join('\n')}\n</ol>`,
});
