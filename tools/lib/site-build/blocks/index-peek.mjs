// A gallery as an index: a column of names, and a framed window beside it
// that shows the piece under the pointer or the keyboard.
import { design, esc, items, num, shot, told } from './a-kit.mjs';

export default design({
  id: 'index-peek', kind: 'tiles', pictured: true,
  when: 'four or more named works or places, read as a catalogue index',
  not: 'the pictures must be seen large at once, or there are no names',
  min: 4,
  body: (d, p) => items(d.tiles, (t, i) => `<div class="bk-entry" `
    + `tabindex="0">\n${num(i)}${told(t.name, t.say)}\n${shot(p, i)
    || `<span class="bk-pic bk-word" aria-hidden="true">${esc(t.name)}</span>`
    }</div>`, 'bk-index-list', 'ol'),
});
