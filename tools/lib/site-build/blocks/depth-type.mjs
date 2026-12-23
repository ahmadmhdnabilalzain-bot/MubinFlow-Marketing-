// An opening in layers of type: each fact stands at its own depth and size
// and the layers settle onto one plane as the visitor reads in.
import { design, esc, items } from './a-kit.mjs';

export default design({
  id: 'depth-type', kind: 'facts',
  when: 'the facts are very short words or phrases that can be set huge, as '
    + 'a manifesto',
  not: 'a fact runs over a few words, or there are more than six',
  body: (d) => '<div class="bk-well">\n' + items(d.facts, (f) => esc(f),
    'bk-layers') + '\n</div>',
});
