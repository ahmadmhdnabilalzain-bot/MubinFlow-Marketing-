// Every banned-pattern gate of this register, in one list (LEDGER 4tn).
// Wired into tools/lib/ui-bans.mjs so check-ui-bans runs them too.
import { RULES_A } from './ui-bans-rules-a.mjs';
import { RULES_B } from './ui-bans-rules-b.mjs';
import { RULES_C } from './ui-bans-rules-c.mjs';
import { RULES_D } from './ui-bans-rules-d.mjs';
import { RULES_E } from './ui-bans-rules-e.mjs';

export const RULE_GATES = [...RULES_A, ...RULES_B, ...RULES_C, ...RULES_D,
  ...RULES_E];
