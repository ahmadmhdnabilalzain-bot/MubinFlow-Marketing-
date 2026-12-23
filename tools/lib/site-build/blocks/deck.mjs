// A story as a deck: each chapter is a sheet that stays at the top while
// the next slides over it, the ones beneath stepping back into depth.
import { design, items, num, shot, told } from './a-kit.mjs';

export default design({
  id: 'deck', kind: 'chapters', pictured: true,
  when: 'three to six chapters build one on another: how a service unfolds',
  not: 'a chapter is very long, or the visitor must compare them side by side',
  body: (d, p) => items(d.chapters, (c, i) => `<div class="bk-sheet">\n${
    num(i)}<div class="bk-say">\n${told(c.title, c.say)}\n</div>\n${
    shot(p, i)}</div>`, 'bk-stack', 'ol'),
});
