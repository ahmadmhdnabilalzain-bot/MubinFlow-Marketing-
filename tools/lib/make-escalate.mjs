// A made document the signer keeps returning goes up to the seat above
// the signer, never to a person (LEDGER 4rd, 4qp, 4kf): after the
// rounds (MARKETING_TALK_ROUNDS), the next sign-off is run by the next senior
// seat; the final seat's own returns hold the document.
import { loadApprovals, nextSeat } from './approvals.mjs';
import { MARKETING_TALK_ROUNDS as ROUNDS }
  from '../../packages/contract/src/marketing-rounds.ts';

/** { signer, filed } when the next sign-off moves up a seat; { held }
 * when the final seat has returned it as often; null otherwise. */
export function escalation(root, life, returns, atSign = true) {
  const m = loadApprovals(root);
  if (returns < ROUNDS) return null;
  const up = nextSeat(m, life.signer);
  if (up === null) return atSign ? { held: life.signer } : null;
  return { signer: up, filed: { kind: 'escalation', artifact: life.artifact,
    from: life.signer, to: up, decidedBy: life.signer,
    reason: `${returns} returns by ${life.signer}` } };
}

/** The refusal text when the final seat holds a document. */
export const heldWhy = (artifact, seat, runs) => `make-held: ${seat}, `
  + `the final seat, returned ${artifact} after ${runs} runs; it stays `
  + 'with the maker for rework (no person is asked)';
