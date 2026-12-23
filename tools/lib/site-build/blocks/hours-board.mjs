// Days and hours on a split-flap board, as at a station: the flaps turn
// over into place row by row.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'hours-board',
  shape: 'table',
  when: 'opening hours, sailing or session times, a name and a time a row',
  not: 'the detail of a row is a long sentence',
  html: (d) => `<ul class="bk-board">\n${d.items.map((x, i) => `<li style=`
    + `"--i:${i}">\n<b>${esc(x.name)}</b>\n<span>${esc(x.say)}</span>\n</li>`)
    .join('\n')}\n</ul>`,
});
