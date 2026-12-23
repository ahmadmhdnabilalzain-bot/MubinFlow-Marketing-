// Filed quotes as cards that pile up in depth while the visitor reads:
// each new one lands on the last, which sinks back.
import { esc, quoted, who } from './kit-b.mjs';

export default quoted({
  id: 'proof-stack',
  min: 2,
  when: 'a few filed quotes each deserve a full read',
  not: 'there is one quote, or so many that a pile would be tiresome',
  html: (d) => `<ol class="bk-pile">\n${d.quotes.map((q, i) => `<li style=`
    + `"--i:${i}">\n<figure>\n<blockquote><p>${esc(q.quote)
    }</p></blockquote>\n${who(q)}\n</figure>\n</li>`).join('\n')}\n</ol>`,
});
