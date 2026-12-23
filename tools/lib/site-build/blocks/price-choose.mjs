// One plan at a time, very large: the visitor picks by name and the
// panel swings to it. Radio buttons, so arrow keys do the same.
import { esc, money, points, priced } from './kit-b.mjs';

export default priced({
  id: 'price-choose',
  min: 2,
  when: 'the visitor knows which size they are and wants only that one',
  not: 'the point is to compare the plans side by side',
  html(d, p) {
    const first = Math.max(d.plans.findIndex((x) => x.featured), 0);
    const g = `pc${p.n}`;
    const tabs = d.plans.map((x, i) => `<input type="radio" name="${g}" `
      + `id="${g}-${i}"${i === first ? ' checked' : ''}>\n<label for="${g
      }-${i}">${esc(x.name)}</label>`).join('\n');
    const panels = d.plans.map((x) => `<div class="bk-plan">\n<p class=`
      + `"bk-sum">${money(x)}</p>\n<div>\n<h3>${esc(x.name)
      }</h3>${x.per ? `\n<p>${esc(x.per)}</p>`
        : ''}\n${points(x)}</div>\n</div>`);
    return `<div class="bk-pick">\n${tabs}\n<div class="bk-panels">\n${
      panels.join('\n')}\n</div>\n</div>`;
  },
});
