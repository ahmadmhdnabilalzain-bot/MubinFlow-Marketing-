// Where a website order stands, from its file alone: the flow's next
// step, with the client's moves (pick, motion choice, payment, approval)
// named as steps, and the steps still to come in the flow's order.
import { designRich } from './rich-media-record.mjs';
import fs from 'node:fs';
import { nextStep } from './brand-source.mjs';
import { motionOf, orderIsPaid } from './order-wiring.mjs';
import { approvalStands, buildRecordOf } from './build-folder.mjs';
import { matchDue } from './build-match.mjs';
import { barDue } from './sector-bar-compare.mjs';
import { pageReviewDue } from './page-review.mjs';
import { contactDue } from './contact-check.mjs';
import { launchDue, launchRound, LIVE } from './site-launch-due.mjs';
import { cardSequence, onCardPath } from './card-path.mjs';
import { askProblems, CONCEPT_STEPS, paymentOwed } from './pay-first.mjs';
import { readText } from './read-text.mjs';

// Every step of the order, the client's moves among them, in the order
// the flow takes them. `ahead` is what follows the step in this list,
// so a wait can say which automatic steps run after the client's move.
export const SEQUENCE = ['brief-confirm', 'payment',
  'council-record', 'website-concept', 'concept-preview',
  'website-concept-pictures', 'pick', 'website-visuals', 'website-design',
  'website-motion-choice', 'website-motion', 'website-build',
  'build-match', 'bar-compare', 'approve', 'hosting', 'launch'];

const list = (v) => (Array.isArray(v) ? v : []);
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** A build made again is a step of its own on the clock, which never
 * runs a done step twice. */
export function buildRound(state, order) {
  const had = state.step === 'website-build' && buildRecordOf(order);
  return had ? { ...state, round: had.n + 1 } : state;
}

/** Where an order stands: the flow's next step, with the client's
 * moves (pick, motion choice, payment, approval) named as steps. */
<<<<<<< HEAD
export function stateOf(order, orderFile, floorReady = true) {
||||||| merged common ancestors
export function stateOf(order, floorReady = true) {
=======
export function stateOf(order) {
>>>>>>> origin/claude/w-fourth-join
  const doc = (f) => { const t = readText(f); return t && JSON.parse(t); };
  // staging and live are coded steps of the order (W-GO-LIVE); a new
  // build of a live site goes the same way
  const due = launchDue(order, orderFile);
  if (due) return { step: due, round: launchRound(order),
    ahead: due === LIVE ? [] : ['approve', 'hosting', LIVE] };
  // a client's finished files are handed over: nothing waits after that
  if (order.live === true || (order.delivered && !order.ownSite)) {
    return { step: 'done', done: true };
  }
  const flow = nextStep(order, doc).step;
  const signed = list(order.signed);
  let step = flow;
  // LEDGER 4re: pay first, then concepts; payment is asked only once
  // the brief is confirmed
  if (CONCEPT_STEPS.includes(flow) && paymentOwed(order)) {
    step = askProblems(order).length === 0 ? 'payment' : 'brief-confirm';
    return { step, ahead: aheadOf(order, step) };
  }
  const picked = list(order.picks).length > 0;
  const pictured = list(order.records).some((r) =>
    r.artifact === 'website-concept-pictures');
  const rich = designRich(order);
  const chosen = motionOf(order);
  if (chosen && rich && !rich.routes?.some((r) => r.kind === chosen)) {
    return { step: 'website-design', ahead: aheadOf(order,
      'website-design') };
  }
  if (pictured && !picked && PICK_FOR.includes(flow)) step = 'pick';
  else if (flow === 'website-motion' && !motionOf(order)) {
    step = 'website-motion-choice';
  } else if (flow === 'website-build' && !signed.includes(
    'website-build')) step = orderIsPaid(order) || order.ownSite
    ? 'website-build' : 'payment';
  else if (signed.includes('website-build')) {
    // the built site is compared with the approved picture first (4qh)
    // only our own site has a launch; a client's ends at the hand-over
    const yes = approvalStands(order);
    step = yes && !pageReviewDue(order) ? (order.hosting && order.ownSite
      ? 'launch' : 'hosting')
      : !yes && matchDue(order, orderFile) ? 'build-match'
      : contactDue(order) || barDue(order) || pageReviewDue(order)
        ? 'bar-compare' : 'approve';
  }
  // 4xa: a film's script waits for the client; what they then say runs
  // the maker again, each time as a new round
  const script = order.filmScript;
  if (step === 'website-motion' && script) {
    const ahead = ['website-motion', ...aheadOf(order, 'website-motion')];
    if (!script.approved && !script.change) {
      return { step: 'website-film-script', ahead };
    }
    return { step, ahead: aheadOf(order, step),
      round: 2 * script.n + (script.approved ? 1 : 0) };
  }
  // a maker's work is filed but not judged: the judging is held (4sm)
  const round = list(order.records).filter((r) => r.artifact === step
    && r.kind === 'make').length;
  if (round && !signed.includes(step) && PICTURES.includes(step)) {
    return { step: 'ready-to-judge', of: step, round,
      ahead: aheadOf(order, step) };
  }
  // each build record is compared afresh: its number names the run
  const build = ['build-match', 'bar-compare'].includes(step)
    ? buildRecordOf(order) : null;
  return buildRound({ step, ahead: aheadOf(order, step),
    // the reviewer's run of bar-compare is named apart from the comparison
    ...(build ? { round: build.n + (step === 'bar-compare'
      && !barDue(order) ? 1000 : 0) } : {}) }, order);
}

/** The steps after `step`; live 3D is made in the build, so its time
 * never counts the motion step (LEDGER 5bb, 4xm). */
function aheadOf(order, step) {
  const seq = sequenceOf(order);
  const at = seq.indexOf(step);
  const out = (at < 0 ? [] : seq.slice(at + 1))
    .filter((s) => s !== 'launch' || order.ownSite);
  // a choice already made is no step ahead
  const skip = [...(motionOf(order) ? ['website-motion-choice'] : []),
    ...(order.motion?.motion === 'live-3d' ? ['website-motion'] : [])];
  return out.filter((s) => !skip.includes(s));
}
const sequenceOf = (order) => (onCardPath(order) ? cardSequence(order)
  : SEQUENCE);
const PICTURES = ['website-concept-pictures', 'website-visuals',
  'website-design', 'website-motion'];
const PICK_FOR = ['website-visuals', 'website-design', 'website-motion'];

