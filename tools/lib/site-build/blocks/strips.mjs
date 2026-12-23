// Features as upright strips: choose one and it takes the wide place while
// the others stand by as spines. Radio buttons; arrows move between them.
import { design, esc, shot, told } from './a-kit.mjs';

export default design({
  id: 'strips', kind: 'tiles', pictured: true,
  when: 'three to five features that a visitor explores one at a time',
  not: 'every feature must be read at once, or there are more than five',
  body: (d, p) => `<div class="bk-strips" role="group" aria-label="${
    esc(d.title)}">\n` + d.tiles.map((t, i) => `<input type="radio" name=`
    + `"bk-st${p.n}" id="bk-st${p.n}-${i}"${i ? '' : ' checked'}>\n<label `
    + `for="bk-st${p.n}-${i}">${esc(t.name)}</label>\n<div class="bk-open">`
    + `\n${shot(p, i)}${told(t.name, t.say)}\n</div>`).join('\n') + '\n</div>',
});
