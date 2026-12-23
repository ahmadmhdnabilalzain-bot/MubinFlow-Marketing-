// The way to book as a ticket: what it holds on the body, the action on
// the stub past the perforation.
import { acts, esc, worded } from './kit-b.mjs';

export default worded({
  id: 'enquire-ticket',
  shape: 'table',
  max: 6,
  acts: true,
  when: 'an invitation to book a visit or a place, with the particulars as '
    + '"Name | detail"',
  not: 'the particulars are prices, or there is nothing to book',
  html: (d, p) => `<div class="bk-ticket${p.acts ? ' bk-has' : ''
    }">\n<dl>\n${d.items.map((x) =>
    `<div>\n<dt>${esc(x.name)}</dt>\n<dd>${esc(x.say)}</dd>\n</div>`)
    .join('\n')}\n</dl>${p.acts
    ? `\n<div class="bk-stub">${acts(p)}\n</div>` : ''}\n</div>`,
});
