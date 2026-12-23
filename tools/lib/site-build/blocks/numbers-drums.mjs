// Figures on rolling drums, as on a meter: each digit turns to its place
// as the section is reached. At rest it shows the filed figure.
import figures from './figures.mjs';
import { esc, head } from './kit-b.mjs';

export default {
  id: 'numbers-drums',
  when: 'a few filed figures that should feel counted',
  not: 'there is only one figure, or they are prices',
  copy: figures.copy,
  screen: 'no',
  schema: figures.schema,
  read: figures.read,
  html(d) {
    const rows = d.items.map((x) => `<li>\n<p class="bk-meter" role="img" `
      + `aria-label="${esc(x.value)}">${drums(x.value)}</p>\n<p class=`
      + `"bk-label">${esc(x.label)}</p>\n</li>`);
    return `${head(d)}\n<ul class="bk-meters">\n${rows.join('\n')}\n</ul>`;
  },
};

/** Every digit a drum of its own script's ten; other signs stand. */
function drums(value) {
  return [...value].map((c) => {
    const n = /[0-9\u0660-\u0669]/.test(c)
      ? (c.codePointAt(0) % 16) % 10 : null;
    if (n === null) return `<span aria-hidden="true">${esc(c)}</span>`;
    const zero = c.codePointAt(0) - n;
    const ten = Array.from({ length: 10 }, (_, i) => `<b>${
      String.fromCodePoint(zero + i)}</b>`).join('');
    return `<i aria-hidden="true" style="--n:${n}"><span>${ten}</span></i>`;
  }).join('');
}
