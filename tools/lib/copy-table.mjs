// The "- Question | Other | Ours" lines of a page must be read by the
// site's comparison block, which builds them as a table; lines it cannot
// read would reach the client as raw "|" marks.
import { contentOf } from './site-build/blocks/index.mjs';
import { parseCopy } from './site-build/copy-parse.mjs';

const piped = (n) => n.k === 'li' && n.t.includes('|');

export function tableFaults(english) {
  return parseCopy(english).sections
    .filter((nodes) => nodes.some(piped) && !contentOf('compare', nodes))
    .map((nodes) => `the comparison under "${nodes[0].t}" does not build `
      + 'as a table: at least three columns, a naming line and two rows, '
      + 'every cell filled');
}
