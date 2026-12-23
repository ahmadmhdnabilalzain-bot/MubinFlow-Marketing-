// A story on a dial: a large ring turns under a fixed pointer as the
// chapters pass, so the visitor sees where in the whole they are.
import { design, items, num, told } from './a-kit.mjs';

export default design({
  id: 'dial', kind: 'chapters',
  when: 'the chapters make a cycle or a season that comes round again, three '
    + 'to eight of them',
  not: 'the steps are a straight path with an end, or a chapter is very long',
  body: (d) => '<div class="bk-dialbox">\n<div class="bk-clock" style="--n:'
    + `${d.chapters.length}" aria-hidden="true">\n<div class="bk-face">\n${
      d.chapters.map((c, i) => `<i style="--i:${i}"></i>`).join('')}\n</div>`
    + '\n<em></em>\n</div>\n' + items(d.chapters, (c, i) => `${num(i)}${
      told(c.title, c.say)}`, 'bk-turns', 'ol') + '\n</div>',
});
