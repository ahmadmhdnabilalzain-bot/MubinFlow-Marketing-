// Every banned-pattern gate of this register, in one list (LEDGER 4tn).
// Wired into tools/lib/ui-bans.mjs so check-ui-bans runs them too.
import { RULES_A } from './ui-bans-rules-a.mjs';
import { RULES_B } from './ui-bans-rules-b.mjs';
import { RULES_C } from './ui-bans-rules-c.mjs';
import { RULES_D } from './ui-bans-rules-d.mjs';
import { RULES_E } from './ui-bans-rules-e.mjs';
import { UI3 } from './rules-map-ui3.mjs';

export const RULE_GATES = [...RULES_A, ...RULES_B, ...RULES_C, ...RULES_D,
  ...RULES_E];

/** Ids W-K5's own gates already use, and two of mine they cover under
 * another name (arabic-stock-phrases, vague-buttons): their detector
 * runs, mine stays tested here but is not run twice. */
export const SHADOWED = new Set(['text-justify', 'harsh-border',
  'pastel-badge', 'img-alt', 'object-fit-fill', 'gradient-text',
  'scroll-listener', 'target-blank', 'div-click', 'console-log',
  'machine-words', 'blocking-script', 'arabic-stock', 'button-copy']);
// The 4sh items a gate carries, read from the register's map; a gate for
// a rule outside the 200 names the nearest item (W-K5's items test).
const NEAR = { 'ai-word': [142], 'crm-only': [150],
  'efficiency-promise': [151] };
const itemsOf = (id) => NEAR[id] ?? Object.entries(UI3)
  .filter(([, s]) => s.slice(2).split('|')[0].split(',').includes(id))
  .map(([n]) => +n);
export const ACTIVE_GATES = RULE_GATES.filter((g) => !SHADOWED.has(g.id))
  .map((g) => ({ ...g, items: itemsOf(g.id) }));
