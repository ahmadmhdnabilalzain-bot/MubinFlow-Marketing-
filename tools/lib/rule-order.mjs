// The one order of rules (the lead's ruling, 24 December): the higher one
// wins. Said at the head of every agent's owner rules and of the
// rules-in-force list, the two places read before work.
export const RULE_ORDER = [
  'Where two rules differ, the higher of these wins; a lower one never'
    + ' overrides it:',
  '1. The owner\'s latest word (LEDGER.md; the newer entry, where it speaks'
    + ' of the same thing).',
  '2. `org/settled/README.md`, then the other files of `org/settled/`.',
  '3. The service\'s own rules and `docs/standards/`.',
  '4. The role\'s pack (SKILL.md, frameworks).',
  '5. Playbooks and templates.',
  '6. Worked examples, studies, history: they show, they never permit.',
  'A replaced rule names what replaced it (`org/ledger-supersedes.json`).'
    + ' Two pages of the same height clash and nothing above settles it: stop'
    + ' and give the clash to the lead; never pick one.',
];
