// Prices as solid blocks that stand as tall as they cost: the eye reads
// the step from one plan to the next before it reads a figure.
import { esc, money, points, priced } from './kit-b.mjs';

export default priced({
  id: 'price-stairs',
  min: 2,
  when: 'two to four plans rise in price and the size of each step matters',
  not: 'the plans are not on one scale, or there are more than four',
  html(d) {
    const top = Math.max(...d.plans.map((p) => p.value), 1);
    return `<ol class="bk-stairs">\n${d.plans.map((p) => `<li class=`
      + `"bk-plan${p.featured ? ' bk-on' : ''}" style="--h:${
        (p.value / top).toFixed(3)}">\n<div class="bk-block">\n<p class=`
      + `"bk-sum">${money(p)}</p>${p.per ? `\n<p class="bk-per">${esc(p.per)
      }</p>` : ''}\n</div>\n<h3>${esc(p.name)}</h3>\n${points(p)
      }\n</li>`).join('\n')}\n</ol>`;
  },
});
