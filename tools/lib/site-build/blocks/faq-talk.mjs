// Questions and answers set as a conversation: the visitor's on one side,
// the reply on the other, each coming forward as it is read.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'faq-talk',
  shape: 'chapters',
  when: 'a few everyday questions with short, plain answers, all to be '
    + 'read at once',
  not: 'long answers, or many questions',
  fits: (items) => items.length <= 6,
  html: (d) => `<div class="bk-talk">\n${d.items.map((x) => `<div>\n<h3>${
    esc(x.name)}</h3>\n<p>${esc(x.say)}</p>\n</div>`).join('\n')}\n</div>`,
});
