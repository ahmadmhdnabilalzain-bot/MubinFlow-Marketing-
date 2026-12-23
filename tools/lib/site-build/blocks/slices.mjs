// The product cut into leaves: upright slices of the screen stand at
// different depths and close into one picture as the visitor arrives.
import { design, esc, img, items } from './a-kit.mjs';

const CUTS = 6;

export default design({
  id: 'slices', kind: 'screen',
  when: 'one true wide screen should arrive with a moment of assembly, with '
    + 'three or more short facts',
  not: 'there is no true picture, or the page already assembles one',
  body: (d, p) => '<figure class="bk-blades">\n' + Array.from(
    { length: CUTS }, (_, i) => `<div style="--c:${i}"${i
      ? ' aria-hidden="true"' : ''}>${img(p.screen, i ? '' : d.title)}</div>`)
    .join('\n') + '\n</figure>\n' + items(d.facts, (f) => esc(f), 'bk-notes'),
});
