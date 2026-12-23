// Features as great lines of type: the one under the pointer or the
// keyboard comes forward in the light and the rest step back.
import { design, items, shot, told } from './a-kit.mjs';

export default design({
  id: 'lens-rows', kind: 'tiles', pictured: true,
  when: 'three to seven features each with a name and a sentence, to be '
    + 'scanned as a list of strong names',
  not: 'the features are steps, or the names are long sentences',
  body: (d, p) => items(d.tiles, (t, i) => `<div class="bk-row" tabindex="0">`
    + `\n${told(t.name, t.say)}\n${shot(p, i)}</div>`, 'bk-lines'),
});
