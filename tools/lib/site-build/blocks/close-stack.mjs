// The closing points as great slabs that drop and settle on one another,
// the action under the pile.
import { acts, esc, worded } from './kit-b.mjs';

export default worded({
  id: 'close-stack',
  shape: 'list',
  min: 3,
  max: 4,
  acts: true,
  when: 'a closing that sums up in three or four short lines',
  not: 'mid-page, or the lines are sentences of any length',
  html: (d, p) => `<ul class="bk-slabs">\n${d.items.map((x) => `<li>${
    esc(x.say)}</li>`).join('\n')}\n</ul>${acts(p)}`,
});
