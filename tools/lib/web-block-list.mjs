// The blocks an order may place (LEDGER 4vc, 4vb, 4vy, 5dt), built at
// run time from the block catalogue and put in the system text of every
// build call, so the maker and the reviewer read the same list. It
// lists only the blocks the page runtime can place and no owner ban
// refuses (placeable()).
import { placeable, blockLine, PROP_SETS } from './web-assemble.mjs';
import { enumsText } from './web-enums.mjs';
import { catalogue } from './web-mounts.mjs';
import { wrap } from './web-blocks-gen.mjs';
import { gateLines } from './web-gate-rules.mjs';

/** Rules written beside a block: the owner's bans, in the block's own
 * entry (docs/standards/ui-bans-2.md, particle fields). */
export const BLOCK_RULES = {
  'particle-form': 'Place it only when the concept asks for it, and '
    + 'only to form the brand\'s own word or mark (the `word` prop) or '
    + 'the content; particles never fill a section as a field (owner '
    + 'ban 4se).',
};

const PLACING = [
  'Place a block as a `div` with `data-mf-block="<id>"` and '
  + '`data-mf-props=\'<JSON>\'`, its fallback inside the div, files '
  + 'only from the order\'s list.',
  'The fallback inside the div is the real content of the block (text, '
  + 'a picture of the order): the page must be whole without script.',
  'You never write script. Props are JSON, every prop has a default, '
  + 'and a prop outside the list is refused.',
  'A block that is not on this list cannot be placed and is refused; '
  + 'the aurora shaders are left out by the owner\'s ban on aurora '
  + 'backgrounds as filler (4se).',
  'A prop named `+shader` or `+micro` stands for a set every block of '
  + 'that name carries whole: ' + Object.entries(PROP_SETS).map(([n, s]) =>
    `${n} is ${s.join(', ')}`).join('; ') + '.',
  'A prop written `<one of N slugs in "Long prop lists", id>` takes '
  + 'only a slug from that section below: read it before you place the '
  + 'block. A value outside it is refused, so none is guessed.',
  'Budgets are gzip bytes of the one runtime the page loads; place '
  + 'few blocks, each for a reason the concept gives. Under reduced '
  + 'motion the runtime holds each block still.'];

const bullet = (t) => wrap(t, 74).map((l, i) => (i ? '  ' : '- ') + l);

/** One block's entry: its line of the list, the budget, right to
 * left, and the rule beside it when it has one. */
export function entryOf(d) {
  const kb = `${(d.budget.gzipBytes / 1000).toFixed(1)} KB gzip`;
  // a space after each comma of a JSON prop lets a long one wrap; an
  // enum's `|` gets spaces only when the list alone would pass the line
  // (the list is cached with the system text: every byte counts)
  const text = `${blockLine(d).replace(/,(?=["{\[])/g, ', ')
    .replace(/\S{60,}/g, (t) => t.replace(/\|/g, ' | '))
  }. Budget: ${kb}. RTL: `
    + `${d.rtl.supported ? 'yes' : 'no'}.`
    + (BLOCK_RULES[d.id] ? ` Rule: ${BLOCK_RULES[d.id]}` : '');
  // continuation lines are not indented: a list item may continue flush
  return wrap(text, 80).join('\n');
}

/** The list's text, from the catalogue map. */
export function segmentText(cat) {
  const list = placeable(cat).map(entryOf).join('\n');
  const gates = gateLines().flatMap((l) => {
    const [a, ...b] = wrap(l, 74);
    return [a, ...b.map((x) => `  ${x}`)];
  }).join('\n');
  return ['# Web page build: the gates and the blocks', '',
    '## How to place a block', '', ...PLACING.flatMap(bullet), '',
    '## What the build checks on your page', '',
    ...wrap('Every gate below runs on the page you write; a page that '
      + 'fails one is refused and written again. Write the head and the '
      + 'text so each passes the first time. A gate marked [needs address] '
      + 'runs once the site has an address.', 74), '', gates, '',
    '## Blocks you may place', '', list, '',
    enumsText(placeable(cat))].join('\n');
}

/** The list the build calls carry (made once: the catalogue is code). */
let made;
export const blockSection = () => (made ??= segmentText(catalogue()));
