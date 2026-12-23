// Each place behind a door of its own: the door swings on its hinge as
// the visitor arrives, and what is behind it is read.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'places-doors',
  shape: 'chapters',
  when: 'a few branches, rooms or places, each with a paragraph',
  not: 'one place only, or more than six',
  fits: (items) => items.length <= 6,
  html: (d) => `<ul class="bk-street">\n${d.items.map((x, i) => `<li>\n`
    + `<div class="bk-room">\n<p>${esc(x.say)}</p>\n</div>\n<div class=`
    + `"bk-door">\n<span aria-hidden="true">${i + 1}</span>\n<h3>${
      esc(x.name)}</h3>\n<i aria-hidden="true"></i>\n</div>\n</li>`)
    .join('\n')}\n</ul>`,
});
