// Prices: only the order's filed price list, in AED, never a figure from
// anywhere else (filed.mjs). One plan may be filed as the featured one.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { head, opening } from './parts.mjs';

const amount = (n) => n.toLocaleString('en-US');

export default {
  id: 'pricing',
  when: 'the order holds a filed price list and the section is about price',
  not: 'no price list is filed (it cannot be offered then), or the client '
    + 'quotes each job',
  copy: '"## " heading and paragraphs; the plans come from the order',
  screen: 'no',
  schema: opens({ plans: many(shape({ name: text, amount: text,
    points: many(text, 0) }), 1) }),
  read(nodes, { filed, lang = 'en' } = {}) {
    const o = opening(nodes);
    const list = filed?.prices;
    if (!o || o.body.length || !list) return null;
    return { title: o.title, intro: o.intro, note: list.note?.[lang],
      plans: list.plans.map((p) => ({ name: p.name[lang],
        amount: amount(p.amount), per: p.per?.[lang], featured: p.featured,
        points: p.points?.[lang] ?? [] })) };
  },
  html(d) {
    const plan = (p) => `<li class="bk-plan${p.featured ? ' bk-on' : ''}">\n`
      + `<h3>${esc(p.name)}</h3>\n<p class="bk-price"><bdi><small>AED</small> `
      + `${p.amount}</bdi></p>\n${p.per ? `<p class="bk-per">${esc(p.per)
      }</p>\n` : ''}<ul>\n${p.points.map((t) => `<li>${esc(t)}</li>`)
        .join('\n')}\n</ul>\n</li>`;
    return `${head(d)}\n<ul class="bk-plans">\n${d.plans.map(plan).join('\n')
    }\n</ul>${d.note ? `\n<p class="bk-note">${esc(d.note)}</p>` : ''}`;
  },
};
