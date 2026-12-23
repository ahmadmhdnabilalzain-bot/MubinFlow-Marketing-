// Questions as an index; the answer turns up like a page. Radio buttons,
// so arrow keys move through the questions.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'faq-turn',
  shape: 'chapters',
  min: 3,
  when: 'three to eight questions, each a "###" part with its answer',
  not: 'the parts are services or stages, or more than eight questions',
  fits: (items) => items.length <= 8,
  html(d, p) {
    const g = `fq${p.n}`;
    return `<div class="bk-book">\n${d.items.map((x, i) => `<label>`
      + `<input type="radio" name="${g}"${i ? '' : ' checked'}><span>${
        esc(x.name)}</span></label>\n<div class="bk-leaf">\n<p>${
        esc(x.say)}</p>\n</div>`).join('\n')}\n</div>`;
  },
});
