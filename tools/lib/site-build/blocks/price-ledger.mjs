// Prices as leaves of a price book: one wide ruled leaf a plan, the
// amount at its far end; each leaf lifts flat as it is reached.
import { esc, money, points, priced } from './kit-b.mjs';

export default priced({
  id: 'price-ledger',
  when: 'plans differ mostly in what they include and each list is read '
    + 'in full',
  not: 'there is one price, or the visitor must compare item by item',
  html: (d) => `<ol class="bk-leaves">\n${d.plans.map((p) => `<li class=`
    + `"bk-plan${p.featured ? ' bk-on' : ''}">\n<div>\n<h3>${esc(p.name)
    }</h3>\n${points(p)}\n</div>\n<p class="bk-sum">${money(p)}${p.per
      ? `<span>${esc(p.per)}</span>` : ''}</p>\n</li>`).join('\n')}\n</ol>`,
});
