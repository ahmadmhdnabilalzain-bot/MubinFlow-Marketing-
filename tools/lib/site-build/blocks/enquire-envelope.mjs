// What to send with an enquiry, as a letter rising out of its envelope.
import { acts, esc, worded } from './kit-b.mjs';

export default worded({
  id: 'enquire-envelope',
  shape: 'list',
  max: 6,
  acts: true,
  when: 'the section asks the visitor to write, and lists what to include',
  not: 'the items are features or steps, or nothing is asked for',
  html: (d, p) => `<div class="bk-post">\n<div class="bk-letter">\n<ol>\n${
    d.items.map((x) => `<li>${esc(x.say)}</li>`).join('\n')}\n</ol>${acts(p)
  }\n</div>\n<div class="bk-flap" aria-hidden="true"><i></i><i></i></div>\n`
    + '</div>',
});
