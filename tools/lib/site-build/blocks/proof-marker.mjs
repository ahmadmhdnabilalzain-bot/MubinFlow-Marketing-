// Each quote set very large, a marker drawing under its words as the
// reader goes, so the eye is led line by line.
import { esc, quoted, who } from './kit-b.mjs';

export default quoted({
  id: 'proof-marker',
  when: 'one or two filed quotes, short enough to be set very large',
  not: 'long quotes or many of them',
  html: (d) => `<div class="bk-marks">\n${d.quotes.map((q) => `<figure>\n`
    + `<blockquote><p><span>${esc(q.quote)}</span></p></blockquote>\n${
      who(q)}\n</figure>`).join('\n')}\n</div>`,
});
