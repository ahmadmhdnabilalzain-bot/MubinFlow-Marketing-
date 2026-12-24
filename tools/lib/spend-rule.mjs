// The owner's spend rule for an order (LEDGER 4qb, am-21, 4ys): what was
// said about spend is recorded, `spend: { cap, until, by, said, date }`,
// by `spend <order> --no-cap | --cap <usd> --by <who> --said <words>`,
// with the words verbatim and logged in the job's history, as `amend`
// does. No money figure stops a run; the turn and time limits (hang
// guards) stay in every case, and usage is still metered.
import {
  logEvent, openMakeHost, refuse, uae,
} from './make-util.mjs';
import { modelNames } from './picture-go.mjs';

/** "No cost limit": a number no run reaches, one the stores accept. */
export const NO_COST_LIMIT = Number.MAX_SAFE_INTEGER;
/** The limits of one agent run: turns and time guard against a hang;
 * cost is reported, never a stop (4ys). */
export const DEFAULT_LIMITS = { maxTurns: 60, maxSeconds: 1200,
  maxCostMicros: NO_COST_LIMIT };
/** The figure a call is noted at before it runs; an estimate only. */
export const ESTIMATE_USD = 6;
export const UNTIL = 'order-finished';

const word = (v) => typeof v === 'string' && v.trim().length > 0;

/** The per-run limits of an order: the same whatever it was told. */
export function limitsOf() {
  return { ...DEFAULT_LIMITS };
}

/** The USD noted for a run before it is made. */
export const estimateUsdOf = () => ESTIMATE_USD;

/** Every reason a spend rule is refused; [] when it stands. */
export function spendProblems(opts) {
  const out = [];
  const none = opts['no-cap'] === true;
  const num = opts.cap !== undefined;
  if (none === num) out.push('spend needs exactly one of --no-cap or '
    + '--cap <usd>');
  if (num && !(opts.cap !== true && Number(opts.cap) > 0
    && Number.isFinite(Number(opts.cap)))) {
    out.push('--cap must be a number of USD above zero');
  }
  if (opts.pictures !== undefined && !modelNames(opts.pictures).length) {
    out.push('--pictures must name a picture model of org/gen-models.json');
  }
  if (!word(opts.by)) out.push('spend needs --by "<who said it>"');
  if (!word(opts.said)) out.push('spend needs --said "<their words>"');
  return out;
}

/** `spend <order.json> --no-cap|--cap <usd> --by <who> --said <words>
 * [--pictures <model>]` (the picture go of 5bj). */
export async function spendCommand(file, opts, deps) {
  const bad = spendProblems(opts);
  if (bad.length > 0) return refuse(bad);
  const order = deps.read(file);
  const cap = opts['no-cap'] === true ? 'none' : Number(opts.cap);
  const entry = { cap, until: UNTIL, by: opts.by.trim(),
    said: opts.said, date: uae(Date.now()).slice(0, 10),
    // 5bj: the go names its model and the one order it covers; a later
    // rule that names no model keeps it
    ...(opts.pictures ? { pictures: { model: opts.pictures,
      order: order.orderId } }
      : order.spend?.pictures ? { pictures: order.spend.pictures } : {}) };
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'client', id: entry.by }, 'order-file',
      undefined, 'spend-rule', `${entry.by} set the spend rule: ${
        cap === 'none' ? 'no cap' : `cap USD ${cap}`} until the order `
        + `is finished${opts.pictures ? `; pictures by ${opts.pictures} `
          + 'only, no film' : ''}`);
    deps.write(file, { ...order, spend: entry });
  } finally { await w.close(); }
  console.log(`SPEND ${file}: ${cap === 'none' ? 'no cap' : `cap USD ${
    cap}`} until the order is finished`);
}
