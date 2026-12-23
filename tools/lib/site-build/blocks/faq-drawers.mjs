// Questions as the drawers of a cabinet: a drawer front each, pulled out
// to show its answer. Native details, so the keyboard just works.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'faq-drawers',
  shape: 'chapters',
  when: 'many questions that a visitor looks through for their own',
  not: 'two questions or fewer',
  min: 3,
  html: (d) => `<div class="bk-cabinet">\n${d.items.map((x) => `<details>\n`
    + `<summary><i aria-hidden="true"></i>${esc(x.name)}</summary>\n<div>\n`
    + `<p>${esc(x.say)}</p>\n</div>\n</details>`).join('\n')}\n</div>`,
});
