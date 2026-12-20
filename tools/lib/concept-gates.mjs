// The gates a made website-concept document meets before the creative
// director's review (LEDGER 4lc, 4pt): the one list `make` runs after
// each submission (make-concept-run.mjs) and `tools/concept-gates.mjs`
// runs on a stored submission, with no model call. One list, so the two
// can never differ. Pure: nothing here runs a model or writes a file.
import { keptProblems, docProblems } from './make-concept.mjs';
import { producedFaults } from './make-facts.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { changeListFaults, changeListProblems } from './change-list.mjs';
import { intakeOf } from './order-context.mjs';
import { conceptAmbitionFaults } from './ambition-gate.mjs';

/** Every fault of the document `body` against the order: the kept five
 * (`kept`), the flow's design, signed-fact and review rules, then the
 * record of the uploads and the talk of the agent's own tools. `m`: the
 * marketing package. [] when the document stands. */
export function conceptGateFaults(m, order, body, kept) {
  return [...keptProblems(body, kept),
    ...changeListProblems(order, intakeOf(order)),
    ...changeListFaults(order, JSON.stringify(body ?? {}), {},
      intakeOf(order)),
    ...docProblems(body, order, suiteRecordOf(order)),
    ...producedFaults(m, order, body), ...conceptAmbitionFaults(body)];
}
