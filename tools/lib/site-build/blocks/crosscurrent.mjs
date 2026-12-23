// An opening of two crossing bands: the facts run as two long ribbons that
// slide against each other with the scroll, tilted across the page.
import { design, esc, li } from './a-kit.mjs';

const band = (list, cls, hidden) => `<ul class="bk-band ${cls}"${hidden
  ? ' aria-hidden="true"' : ''}>\n${li([...list], (f) => esc(f))}\n</ul>`;

export default design({
  id: 'crosscurrent', kind: 'facts',
  when: 'four or more short facts, services or words should read as energy '
    + 'at the head of a part',
  not: 'the items need explaining, or the client\'s tone is very quiet',
  min: 4,
  body: (d) => `<div class="bk-cross">\n${band(d.facts, 'bk-b1')}\n${
    band([...d.facts].reverse(), 'bk-b2', true)}\n</div>`,
});
