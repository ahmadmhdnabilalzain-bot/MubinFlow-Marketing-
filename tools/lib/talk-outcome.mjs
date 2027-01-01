// What an act on a ruling, or a ruling call, answers: one declared outcome,
// never null or undefined (LEDGER 5dp). Each has its own consequence in
// talk-ruling.mjs; an unknown value is a fault, held and said aloud.

/** The names, in the words each value carries as `outcome`. */
export const OUTCOMES = Object.freeze(['acted', 'later', 'same-work',
  'cannot-say', 'nobody-to-act', 'none-left', 'question']);

const out = (outcome, more) => Object.freeze({ outcome, ...more });

/** It was done: `words` the maker's own, `event` what code knows. */
export const acted = ({ words, event } = {}) => out('acted',
  { words, event });
/** Not yet: why, and `at`, the time it is due, where it is known. */
export const later = (why, at) => out('later', { why, at });
/** New work was asked and the same came: a counted try. */
export const sameWork = (why) => out('same-work', { why });
/** Whether it is met cannot be told: held. */
export const cannotSay = (why) => out('cannot-say', { why });
/** No one here can do it: held, and the row says `who` is missing. */
export const nobodyToAct = (who) => out('nobody-to-act', { who });
/** No try is left: to the manager, then held. */
export const noneLeft = (why) => out('none-left', { why });

/** The maker asks about the ruling: to the manager, who answers. */
export const question = (words) => out('question', { words });

/** True for one of the values above. */
export const isOutcome = (v) => OUTCOMES.includes(v?.outcome);
