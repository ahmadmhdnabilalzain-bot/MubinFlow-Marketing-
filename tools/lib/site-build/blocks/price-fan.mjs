// Plans as cards held like a hand: fanned in depth, the featured card
// foremost; they spread apart as the section is reached.
import { esc, money, points, priced } from './kit-b.mjs';

export default priced({
  id: 'price-fan',
  min: 2,
  when: 'two or three plans and one of them is the one to take',
  not: 'more than three plans, or long lists of points',
  html: (d) => `<ul class="bk-hand">\n${d.plans.map((p, i) => `<li class=`
    + `"bk-plan${p.featured ? ' bk-on' : ''}" style="--k:${
      i - (d.plans.length - 1) / 2}">\n<h3>${esc(p.name)}</h3>\n${points(p)
    }\n<p class="bk-sum">${money(p)}</p>${p.per ? `\n<p class="bk-per">${
      esc(p.per)}</p>` : ''}\n</li>`).join('\n')}\n</ul>`,
});
