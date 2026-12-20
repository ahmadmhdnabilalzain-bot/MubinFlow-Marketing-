// The website-order job's port over the flow's own records and
// functions (packages/worker-service WebsiteOrderPorts). State comes
// from `nextStep` and the order file; a step is run by calling the
// flow's `main` in this process (no shell, no copy of its logic). Paid
// steps ask the order's spend rule. `dry: true` runs nothing at all.
import fs from 'node:fs';
import { nextStep } from './brand-source.mjs';
import { orderIsPaid } from './order-wiring.mjs';
import {
  askProblems, CONCEPT_STEPS, payHolds, paymentOwed,
} from './pay-first.mjs';
import { readText } from './read-text.mjs';

const AUTO = ['floor-guidelines', 'council-record', 'website-concept',
  'concept-preview', 'website-concept-pictures', 'website-visuals',
  'website-design', 'website-motion', 'website-build'];

const list = (v) => (Array.isArray(v) ? v : []);
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** Where an order stands: the flow's next step, with the client's
 * moves (pick, motion choice, payment, approval) named as steps. */
export function stateOf(order, floorReady = true) {
  const doc = (f) => { const t = readText(f); return t && JSON.parse(t); };
  if (order.live === true) return { step: 'done', done: true };
  const flow = nextStep(order, floorReady, doc).step;
  const signed = list(order.signed);
  let step = flow;
  const picked = list(order.picks).length > 0;
  // LEDGER 4re: pay first, then concepts; the client is asked to pay
  // only once the brief is confirmed
  if (CONCEPT_STEPS.includes(flow) && paymentOwed(order)) {
    return { step: askProblems(order).length === 0 ? 'payment'
      : 'brief-confirm', ahead: [] };
  }
  const pictured = list(order.records).some((r) =>
    r.artifact === 'website-concept-pictures');
  if (pictured && !picked && PICK_FOR.includes(flow)) step = 'pick';
  else if (flow === 'website-motion' && !order.motion) {
    step = 'website-motion-choice';
  } else if (flow === 'website-build' && !signed.includes(
    'website-build')) step = orderIsPaid(order) || order.ownSite
    ? 'website-build' : 'payment';
  else if (signed.includes('website-build')) {
    step = order.approved ? (order.hosting ? 'launch' : 'hosting')
      : 'approve';
  }
  const at = AUTO.indexOf(step);
  return { step, ahead: at < 0 ? [] : AUTO.slice(at + 1) };
}
const PICK_FOR = ['website-visuals', 'website-design', 'website-motion'];

const ARGV = {
  'council-record': (f) => ['council', f],
  'website-concept': (f, n) => ['make', f, 'website-concept',
    '--job-number', n],
  'concept-preview': (f, n) => ['make', f, 'concept-preview',
    '--job-number', n],
};

/** The port over one order file per id (`files`: id -> path). */
export function websiteOrderPort(client, files, flow, dry = false) {
  return {
    orders: async () => Object.keys(files),
    state: async (c, id) => stateOf(readJson(files[id])),
    maySpend: async (c, id, step) => {
      const o = readJson(files[id]);
      const held = payHolds(o, step);
      if (held.length > 0) return { ok: false, reason: held.join('; ') };
      return o.spend || orderIsPaid(o) || o.ownSite ? { ok: true }
        : { ok: false, reason: 'no spend rule and no payment recorded' };
    },
    run: async (c, id, step) => {
      if (dry) return { ok: true, note: `dry: ${step} not run` };
      const argv = ARGV[step]?.(files[id], readJson(files[id]).jobNumber
        ?? id);
      if (!argv) return { ok: false, code: 'failed',
        message: `no flow function is bound to ${step}` };
      process.exitCode = 0;
      await flow.main(argv);
      return process.exitCode ? { ok: false, code: 'failed',
        message: `${step} was refused by the flow` } : { ok: true };
    },
  };
}
