// The plan call of a card's picture (LEDGER 4tz, 4yg): a render names
// the pool-carrying model call that made its prompt, and for a card
// that is the writer call that drafted it. A record files it as
// `kept[].planCallId`; an older record's is looked up in the job's
// usage lines by round, lens and seat. Never guessed: no single match
// is a reason to refuse.
import { seatsOf, STEP_CARDS } from './concept-cards.mjs';
import { planProblem } from './render-plan.mjs';
import { jobDir, readUsage } from './usage.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const roleOf = (lens) => seatsOf({}).find((s) => s.lens === lens)?.role;
/** The round a card's id carries ("card-s2-1" is round 2). */
const roundOf = (id) => Number(/^card-[a-z](\d*)-/.exec(id)?.[1]) || 1;

/** The writer call of a card filed without one: the seat's answered
 * call whose reported cost is the record's cost of that seat. */
function lookUp(kept, record, lines) {
  const seat = list(record.seats).find((s) => s.lens === kept.lens
    && s.round === roundOf(kept.id));
  if (!seat) return undefined;
  const hits = lines.filter((l) => l.step === STEP_CARDS
    && l.outcome === 'ok' && l.role === roleOf(kept.lens)
    && Math.abs(l.costUsd - seat.costUsd) < 1e-6);
  return hits.length === 1 ? hits[0].callId : undefined;
}

/** { planId } of one kept card, or { planWhy }: why the gateway would
 * refuse its picture. */
export function planOf(kept, record, lines) {
  const planId = kept.planCallId ?? lookUp(kept, record, lines);
  if (!planId) {
    return { planWhy: `no single writer call of ${kept.id} in the job's `
      + 'usage records (4tz)' };
  }
  const why = planProblem(planId, lines);
  return why ? { planWhy: `${why} (4tz)` } : { planId };
}

/** The job's usage lines under `root`; none when there is no folder. */
export const jobLines = (root, job) => (root && job
  ? readUsage(jobDir(root, job)) : []);
