// A comparison read through one switch: choose a way and every answer
// rolls over in its place. Radio buttons; arrows move between the ways.
import { design, esc } from './a-kit.mjs';

export default design({
  id: 'lens-toggle', kind: 'table', min: 3,
  when: 'two or three ways answer the same questions and the visitor should '
    + 'try each in turn',
  not: 'the answers must be seen side by side, or there are four ways',
  body: (d, p) => {
    const ways = d.columns.slice(1);
    const last = ways.length - 1;
    const tabs = ways.map((w, i) => `<input type="radio" name="bk-lt${p.n}" `
      + `id="bk-lt${p.n}-${i}" class="bk-w${i}"${i === last ? ' checked' : ''
      }>\n<label for="bk-lt${p.n}-${i}">${esc(w)}</label>`).join('\n');
    const rows = d.rows.map(([q, ...a]) => `<div class="bk-q">\n<h3>${
      esc(q)}</h3>\n<div class="bk-slot">${a.map((t, i) => `<p class="bk-a${
      i}">${esc(t)}</p>`).join('')}</div>\n</div>`).join('\n');
    return `<div class="bk-toggle" role="group" aria-label="${
      esc(d.title)}">\n${tabs}\n<div class="bk-answers">\n${rows}\n</div>`
      + '\n</div>';
  },
});
