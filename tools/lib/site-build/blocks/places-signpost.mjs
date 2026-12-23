// Places as arms on one signpost: each points its own way and swings in.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'places-signpost',
  shape: 'table',
  max: 6,
  when: 'two to six places or areas served, each with a short address or '
    + 'note',
  not: 'one place only, or long directions',
  html: (d) => `<ul class="bk-post">\n${d.items.map((x) => `<li>\n<div>\n`
    + `<h3>${esc(x.name)}</h3>\n<p>${esc(x.say)}</p>\n</div>\n</li>`)
    .join('\n')}\n</ul>`,
});
