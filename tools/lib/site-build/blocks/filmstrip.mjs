// A story told sideways: the stage stays still while the chapters travel
// across it like frames of film, one scroll to each frame.
import { design, items, num, shot, told } from './a-kit.mjs';

export default design({
  id: 'filmstrip', kind: 'chapters', pictured: true,
  when: 'three to five chapters follow each other in time, a day or a '
    + 'journey, each with a short paragraph',
  not: 'the paragraphs are long, or there are more than six chapters',
  body: (d, p) => '<div class="bk-track">\n<div class="bk-view">\n'
    + items(d.chapters, (c, i) => `${shot(p, i)}${num(i)}${told(c.title,
      c.say)}`, 'bk-frames', 'ol') + '\n</div>\n</div>',
});
