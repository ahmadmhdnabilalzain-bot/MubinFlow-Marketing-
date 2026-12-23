// The product on a turning block: the screen on one face and a fact on
// each of the others, the block rolling round as the visitor scrolls.
import { design, esc, img, items } from './a-kit.mjs';

export default design({
  id: 'cube', kind: 'screen',
  when: 'one true screen and exactly three short facts that each deserve a '
    + 'face of their own',
  not: 'the facts run long, or the picture has fine text to read',
  body: (d, p) => {
    const faces = d.facts.slice(0, 3).map((f, i) => `<p class="bk-f${i + 1}">`
      + `${esc(f)}</p>`).join('\n');
    return '<div class="bk-roll">\n<div class="bk-hold3">\n<div class='
      + `"bk-cube">\n<figure class="bk-f0">${img(p.screen, d.title)}</figure>`
      + `\n${faces}\n</div>\n</div>\n</div>\n${d.facts.length > 3
        ? items(d.facts.slice(3), (f) => esc(f), 'bk-more') : ''}`;
  },
});
