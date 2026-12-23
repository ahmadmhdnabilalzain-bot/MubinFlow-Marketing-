// A comparison as columns on a podium: each way is a tall standing slab,
// ours raised a step higher and lit from above.
import { design, esc, items } from './a-kit.mjs';

export default design({
  id: 'podium', kind: 'table', min: 3,
  when: 'two or three ways are compared on a few short points and ours should '
    + 'clearly stand out',
  not: 'there are many questions, or the answers run long',
  body: (d) => items(d.columns.slice(1), (w, i) => `<h3>${esc(w)}</h3>\n`
    + `<dl>\n${d.rows.map((r) => `<div><dt>${esc(r[0])}</dt><dd>${
      esc(r[i + 1])}</dd></div>`).join('\n')}\n</dl>`, 'bk-podium'),
});
