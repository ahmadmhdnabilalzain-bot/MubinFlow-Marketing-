// The ways to reach the business as wide keys, one to a line: each pressed
// forward in depth as it is pointed at.
import { acts, esc, worded } from './kit-b.mjs';

export default worded({
  id: 'enquire-channels',
  shape: 'pairs',
  max: 5,
  acts: true,
  when: 'two to five ways to get in touch, each as "Name: detail"',
  not: 'the items are not ways of reaching the business',
  html: (d, p) => `<ul class="bk-keys">\n${d.items.map((x) => `<li>\n<h3>${
    esc(x.name)}</h3>\n<p><bdi>${esc(x.say)}</bdi></p>\n</li>`).join('\n')
  }\n</ul>${acts(p)}`,
});
