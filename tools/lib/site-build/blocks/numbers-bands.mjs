// One figure to a band, enormous, sliding past its words in the other
// direction from the band before it.
import figures from './figures.mjs';
import { esc, head } from './kit-b.mjs';

export default {
  id: 'numbers-bands',
  when: 'two to four filed figures, each worth a whole line',
  not: 'many small figures, or prices',
  copy: figures.copy,
  screen: 'no',
  schema: figures.schema,
  read: figures.read,
  html(d) {
    const rows = d.items.map((x) => `<li>\n<p class="bk-num"><bdi>${
      esc(x.value)}</bdi></p>\n<p class="bk-label">${esc(x.label)
    }</p>\n</li>`);
    return `${head(d)}\n<ol class="bk-bands">\n${rows.join('\n')}\n</ol>`;
  },
};
