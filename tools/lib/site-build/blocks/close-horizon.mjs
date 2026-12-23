// The last word over a floor that runs to the horizon, with a low light
// where they meet: the reasons in a row, then the action.
import { acts, esc, worded } from './kit-b.mjs';

export default worded({
  id: 'close-horizon',
  shape: 'list',
  max: 4,
  acts: true,
  when: 'the closing section of a page: two to four short reasons and an '
    + 'action',
  not: 'mid-page, or the items are long',
  html: (d, p) => `<div class="bk-land">\n<div class="bk-floor" `
    + `aria-hidden="true"></div>\n<ul>\n${d.items.map((x) => `<li>${
      esc(x.say)}</li>`).join('\n')}\n</ul>${acts(p)}\n</div>`,
});
