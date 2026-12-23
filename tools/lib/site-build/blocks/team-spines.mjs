// A team as books on a shelf: each person a tall spine; choosing one
// opens it to what they do. Radio buttons, so arrow keys walk the shelf.
import { esc, initial, worded } from './kit-b.mjs';

export default worded({
  id: 'team-spines',
  shape: 'pairs',
  min: 3,
  max: 7,
  when: 'three to seven people (or teams), each with a line on what they do',
  not: 'the items are services or features, or more than seven people',
  html(d, p) {
    const g = `ts${p.n}`;
    return `<div class="bk-shelf">\n${d.items.map((x, i) => `<div class=`
      + `"bk-book">\n<input type="radio" name="${g}" id="${g}-${i}"${i ? ''
        : ' checked'}>\n<label for="${g}-${i}"><i aria-hidden="true">${
        initial(x.name)}</i><b>${esc(x.name)}</b></label>\n<p>${esc(x.say)
      }</p>\n</div>`).join('\n')}\n</div>`;
  },
});
