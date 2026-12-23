// Two drapes in the client's colour draw apart on the closing words.
import { acts, esc, worded } from './kit-b.mjs';

export default worded({
  id: 'close-drapes',
  shape: 'list',
  max: 4,
  acts: true,
  when: 'a closing that opens something: a launch, a new season, a new '
    + 'branch',
  not: 'mid-page, or the matter is grave',
  html: (d, p) => `<div class="bk-house">\n<ul>\n${d.items.map((x) => `<li>${
    esc(x.say)}</li>`).join('\n')}\n</ul>${acts(p)}\n<i aria-hidden="true">`
    + '</i>\n<i aria-hidden="true"></i>\n</div>',
});
