// Shares as solid pillars on a floor: each as tall as its share of a
// hundred, rising as the section is reached.
import figures, { share } from './figures.mjs';
import { esc, head } from './kit-b.mjs';

export default {
  id: 'numbers-pillars',
  when: 'two to five filed shares out of a hundred',
  not: 'the figures are not percentages',
  copy: figures.copy,
  screen: 'no',
  schema: figures.schema,
  read(nodes) {
    const d = figures.read(nodes);
    return d && d.items.length <= 5 && d.items.every((x) =>
      share(x.value) !== null) ? d : null;
  },
  html(d) {
    const cols = d.items.map((x) => `<li style="--v:${share(x.value) / 100
    }">\n<div class="bk-well"><div class="bk-post" aria-hidden="true">`
      + `<i></i><i></i><i></i></div></div>\n<p class="bk-num"><bdi>${
        esc(x.value)}</bdi></p>\n<p>${esc(x.label)}</p>\n</li>`);
    return `${head(d)}\n<ul class="bk-floor">\n${cols.join('\n')}\n</ul>`;
  },
};
