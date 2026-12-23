// Features on a turning stage: the names stand in a column and the chosen
// one's card swings in on its hinge beside them.
import { design, esc, shot, told } from './a-kit.mjs';

export default design({
  id: 'stage-tabs', kind: 'tiles', pictured: true,
  when: 'three to six features each deserving a full card of its own, with '
    + 'the names kept in view',
  not: 'the features are tiny, or all must be compared at a glance',
  body: (d, p) => `<div class="bk-stage" role="group" aria-label="${
    esc(d.title)}">\n` + d.tiles.map((t, i) => `<input type="radio" name=`
    + `"bk-tb${p.n}" id="bk-tb${p.n}-${i}"${i ? '' : ' checked'}>\n<label `
    + `for="bk-tb${p.n}-${i}" style="--i:${i}">${esc(t.name)}</label>\n<div `
    + `class="bk-card">\n${shot(p, i)}${told(t.name, t.say)}\n</div>`)
    .join('\n') + '\n</div>',
});
