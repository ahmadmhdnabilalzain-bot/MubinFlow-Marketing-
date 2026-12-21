// The gates a made website-concept document meets before the creative
// director's review (LEDGER 4lc, 4pt): the one list `make` runs after
// each submission (make-concept-run.mjs) and `tools/concept-gates.mjs`
// runs on a stored submission, with no model call. One list, so the two
// can never differ. Pure: nothing here runs a model or writes a file.
import { gateFaults } from './gate-rules.mjs';
import { ownerJudges } from './judge-by.mjs';

export {
  conceptDistinctFaults, coverageGate, liveOnlyGate, patternGate,
  wholeOfferGate,
} from './gate-rules-concept.mjs';

const ART = 'website-concept';
/** A fault of the distinctness judge's file: the host settles it (the
 * judge is paid for only once every other gate stands, LEDGER 4rf). */
export const JUDGE_FILE = /^website-concept: the distinctness judge/;

/** Every fault of the document `body` against the order, from the
 * step's one list of gates (gate-rules-concept.mjs): the kept five
 * (`kept`), the flow's design, signed-fact and review rules, the record
 * of the uploads and the rest. `m`: the marketing package. [] when the
 * document stands. */
export const conceptGateFaults = (m, order, body, kept) => gateFaults(ART,
  { m, order, body, kept });

/** True when the only faults left are the judge's file: the host runs
 * the judge, the maker has nothing to repair. */
export const onlyJudgeLeft = (faults) => faults.length > 0
  && faults.every((f) => JUDGE_FILE.test(f));

/** What `artifact_check` tells the maker of a draft (am-40): the same
 * faults `make` would find after the submission. Faults only the host
 * can settle (the judge's file) are not the maker's to repair. */
export function conceptDraftFaults(m, order, body, kept) {
  const bad = conceptGateFaults(m, order, body, kept);
  return !ownerJudges(order) && onlyJudgeLeft(bad) ? [] : bad;
}

/** Gives the step's gates to the agent's `artifact_check` (am-40): the
 * host `w` runs them on any draft of the document. `kept`: the
 * council's concepts as `make` keeps them. */
export const registerConceptGates = (w, order, kept) => w.gates?.set(ART,
  (body) => conceptDraftFaults(w.m, order, body, kept));
