// Which plan holds what: every point filed for any plan, down the side;
// a mark where a plan has it. The featured plan's column is lit.
import { esc, money, priced } from './kit-b.mjs';

const on = (p) => (p.featured ? ' class="bk-on"' : '');

export default priced({
  id: 'price-matrix',
  min: 2,
  when: 'two or three plans share most points and the difference is what '
    + 'the visitor is after',
  not: 'each plan has its own unrelated points, or more than three plans',
  html(d) {
    const all = [...new Set(d.plans.flatMap((p) => p.points))];
    const ar = /[\u0600-\u06FF]/.test(d.title);
    const [yes, no] = ar ? ['\u0646\u0639\u0645', '\u0644\u0627']
      : ['Yes', 'No'];
    const headRow = `<tr><td></td>${d.plans.map((p) => `<th scope="col"${
      on(p)}>${esc(p.name)}<b>${money(p)}</b>${p.per
      ? `<small>${esc(p.per)}</small>` : ''}</th>`).join('')}</tr>`;
    const rows = all.map((t) => `<tr><th scope="row">${esc(t)}</th>${
      d.plans.map((p) => `<td${on(p)}><i class="${p.points.includes(t)
        ? 'bk-y' : 'bk-n'}" role="img" aria-label="${p.points.includes(t)
        ? yes : no}"></i></td>`).join('')}</tr>`);
    return `<div class="bk-scroll" tabindex="0">\n<table>\n<thead>${headRow
    }</thead>\n<tbody>\n${rows.join('\n')}\n</tbody>\n</table>\n</div>`;
  },
});
