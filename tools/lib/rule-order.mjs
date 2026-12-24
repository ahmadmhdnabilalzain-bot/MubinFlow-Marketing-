// The one order of rules (the lead's ruling, 24 December): the higher one
// wins. Said at the head of every agent's owner rules and of the
// rules-in-force list, the two places read before work.
import { wrap } from './build-wrap.mjs';

export const RULE_ORDER = [
  'Where rules differ, the higher wins. 1 the owner\'s latest'
    + ' word (LEDGER.md, newer entry on the same matter); 2'
    + ' `org/settled/README.md`, then the rest of'
    + ' `org/settled/`; 3 service rules and `docs/standards/`; 4 the role\'s'
    + ' pack; 5 playbooks, templates; 6 examples, studies, history (they show,'
    + ' never permit). A replaced rule names its successor'
    + ' (`org/ledger-supersedes.json`). Same height, nothing above settles it:'
    + ' stop, send it to the lead; never pick.',
];

/** The section of an agent file. */
export function orderLines() {
  return ['## Order of rules', '',
    ...RULE_ORDER.flatMap((t) => wrap(t, ''))];
}
