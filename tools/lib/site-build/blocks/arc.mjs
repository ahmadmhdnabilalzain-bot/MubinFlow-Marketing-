// The product as a curved display: the screen bends round the visitor in
// panels and turns past them as it is read.
import { design, esc, img, items } from './a-kit.mjs';

const PANELS = 5;

export default design({
  id: 'arc', kind: 'screen',
  when: 'a wide screen, dashboard or panorama that should surround the '
    + 'visitor, with three or more short facts',
  not: 'the picture is tall or a portrait, or there is none',
  body: (d, p) => '<figure class="bk-curve">\n<div class="bk-panes">\n'
    + Array.from({ length: PANELS }, (_, i) => `<div style="--c:${i - 2}"${
      i === 2 ? '' : ' aria-hidden="true"'}>${img(p.screen, i === 2
      ? d.title : '')}</div>`).join('\n') + '\n</div>\n</figure>\n'
    + items(d.facts, (f) => esc(f), 'bk-marks'),
});
