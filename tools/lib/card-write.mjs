// What a card writer's call carries (LEDGER 4yg, 5br): the sheet and the
// study index in its task, the passages the pool search chose for it,
// and the rules in force that bind an agent. The lead's own rules and
// the whole guides stay out; the card
// gates and the rule reader bind every rule on what it writes. The
// gateway lets exactly this shape through, by what it sends.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './craft-handover.mjs';
import { sha16 } from './knowledge-pool.mjs';
import { loadScope } from './ledger-scope.mjs';

export const LENSES = ['product-led', 'sector-led', 'brand-led'];
export const DIGEST = 'docs/ledger/rules-in-force.md';

export const writerSystem = (seat) => 'You are a senior art director '
  + 'drafting website concept cards. You read the sheet below and '
  + `nothing else. Your lens: ${seat.lens}. Be specific and fresh, `
  + 'never generic. Answer JSON only.';

/** Whether a call is a card write by what it sends; never by a label. */
export const isCardWrite = ({ system, files, guides }) => !files?.length
  && !guides?.length
  && LENSES.some((lens) => system === writerSystem({ lens }));

/** The rules in force less each entry only the lead works by (scope
 * "lead" in org/ledger-scope.json); an entry with no scope stays. */
export function agentRules(root = ROOT) {
  const scope = loadScope(root)?.scope ?? {};
  return fs.readFileSync(path.join(root, DIGEST), 'utf8').replace(
    /^- (\w+):.*\n(?: .*\n)*/gm,
    (entry, id) => (scope[id] === 'lead' ? '' : entry));
}

/** The door's words cut to a card writer's: `full` is what the door
 * packed; its passages stay, its guides give way to the rules in force. */
export const cardKnowledge = (full, root = ROOT) => ({ ...full,
  prefix: agentRules(root), tail: '',
  stepGuides: '', guides: '', shared: false });

/** For the gateway, as `makerWriteCall`: null when not allowed. */
export function cardWriteCall(spec) {
  const w = spec.cardWrite;
  if (spec.provider !== 'anthropic' || !w || !isCardWrite(w)) return null;
  return { delivered: true, kind: 'card-write',
    sectionsSha: sha16(w.system) };
}
