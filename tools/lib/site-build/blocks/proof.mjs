// Customer proof: only words the order has on file, each with who said it,
// where it came from and the day they agreed (filed.mjs). The first is
// set large.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { head, opening } from './parts.mjs';

export default {
  id: 'proof',
  when: 'the order holds filed customer proof and the section is about what '
    + 'customers found',
  not: 'nothing is filed (it cannot be offered then), or the words are ours',
  copy: '"## " heading and paragraphs; the quotes come from the order',
  screen: 'no',
  schema: opens({ quotes: many(shape({ quote: text, who: text }), 1) }),
  read(nodes, { filed, lang = 'en' } = {}) {
    const o = opening(nodes);
    if (!o || o.body.length || !filed?.proof?.length) return null;
    return { title: o.title, intro: o.intro, quotes: filed.proof.map((q) => ({
      quote: q.quote[lang], who: q.name[lang], role: q.role?.[lang] })) };
  },
  html(d) {
    const one = (q, i) => `<figure class="bk-q${i ? '' : ' bk-first'}">\n`
      + `<blockquote><p>${esc(q.quote)}</p></blockquote>\n<figcaption><b>${
        esc(q.who)}</b>${q.role ? `\n<span>${esc(q.role)}</span>` : ''
      }</figcaption>\n</figure>`;
    return `${head(d)}\n<div class="bk-quotes">\n${d.quotes.map(one)
      .join('\n')}\n</div>`;
  },
};
