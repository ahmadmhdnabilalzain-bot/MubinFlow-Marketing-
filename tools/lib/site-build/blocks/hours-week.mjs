// The week drawn to scale: each day's filed hours as a bar across the
// clock, so late nights and short days are seen before they are read.
import { esc, western, worded } from './kit-b.mjs';

/** [from, to] in hours, or null (a day closed, or no two times). */
export function span(t) {
  const m = [...western(t).matchAll(/(\d{1,2}):(\d{2})/g)]
    .map((x) => +x[1] + x[2] / 60);
  if (m.length !== 2) return null;
  const [a, b] = m;
  return a < 24 && b <= 24 && b > a ? [a, b] : null;
}

export default worded({
  id: 'hours-week',
  shape: 'table',
  when: 'opening hours by day, written as 24-hour times such as 9:00 to '
    + '18:00',
  not: 'the hours cross midnight, use am and pm, or there are none',
  fits: (items) => items.some((x) => span(x.say)),
  html(d) {
    const all = d.items.map((x) => span(x.say)).filter(Boolean);
    const lo = Math.floor(Math.min(...all.map((s) => s[0])));
    const hi = Math.ceil(Math.max(...all.map((s) => s[1])));
    const at = (h) => ((h - lo) / (hi - lo)).toFixed(3);
    return `<dl class="bk-week">\n${d.items.map((x) => {
      const s = span(x.say);
      return `<div>\n<dt>${esc(x.name)}</dt>\n<dd>${s ? `<i aria-hidden=`
        + `"true" style="--a:${at(s[0])};--w:${(at(s[1]) - at(s[0]))
          .toFixed(3)}"></i>` : ''}<span>${esc(x.say)}</span></dd>\n</div>`;
    }).join('\n')}\n</dl>`;
  },
});
