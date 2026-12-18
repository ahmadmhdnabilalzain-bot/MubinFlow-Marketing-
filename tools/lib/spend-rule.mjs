// The owner's spend rule for an order (LEDGER 4qb, am-21): no spending
// cap on anything until the order is finished. The order may hold
// `spend: { cap, until, by, said, date }`, recorded by `spend <order>
// --no-cap | --cap <usd> --by <who> --said <words>` with the owner's or
// client's words verbatim and logged in the job's history, as `amend`
// does. `runStep` reads it through `limitsOf`: `cap: 'none'` lifts the
// per-run cost limit, a number sets it, no rule keeps the default. The
// turn and time limits stay in every case. Usage is still metered.
import {
  logEvent, openMakeHost, refuse, uae,
} from './make-util.mjs';

/** The default limits of one agent run, with USD 6 as its cost limit. */
export const DEFAULT_LIMITS = { maxTurns: 60, maxSeconds: 1200,
  maxCostMicros: 6_000_000 };
/** "No cost limit": a number no run reaches, one the stores accept. */
export const NO_COST_LIMIT = Number.MAX_SAFE_INTEGER;
export const UNTIL = 'order-finished';

const word = (v) => typeof v === 'string' && v.trim().length > 0;
const capOf = (order) => order?.spend?.cap;

/** The per-run limits an order's spend rule gives. */
export function limitsOf(order) {
  const cap = capOf(order);
  if (cap === 'none') return { ...DEFAULT_LIMITS,
    maxCostMicros: NO_COST_LIMIT };
  if (typeof cap === 'number' && cap > 0) return { ...DEFAULT_LIMITS,
    maxCostMicros: Math.round(cap * 1e6) };
  return { ...DEFAULT_LIMITS };
}

/** The USD a call is held at before it runs: the limit, but for a run
 * with no cost limit the default one (an estimate only). */
export const estimateUsdOf = (limits) => (limits.maxCostMicros
  >= NO_COST_LIMIT ? DEFAULT_LIMITS.maxCostMicros : limits.maxCostMicros)
  / 1e6;

/** Every reason a spend rule is refused; [] when it stands. */
export function spendProblems(opts) {
  const out = [];
  const none = opts['no-cap'] === true;
  const num = opts.cap !== undefined;
  if (none === num) out.push('spend needs exactly one of --no-cap or '
    + '--cap <usd>');
  if (num && !(Number(opts.cap) > 0 && Number.isFinite(Number(opts.cap)))) {
    out.push('--cap must be a number of USD above zero');
  }
  if (!word(opts.by)) out.push('spend needs --by "<who said it>"');
  if (!word(opts.said)) out.push('spend needs --said "<their words>"');
  return out;
}

/** `spend <order.json> --no-cap|--cap <usd> --by <who> --said <words>`. */
export async function spendCommand(file, opts, deps) {
  const bad = spendProblems(opts);
  if (bad.length > 0) return refuse(bad);
  const order = deps.read(file);
  const cap = opts['no-cap'] === true ? 'none' : Number(opts.cap);
  const entry = { cap, until: UNTIL, by: opts.by.trim().slice(0, 80),
    said: opts.said, date: uae(Date.now()).slice(0, 10) };
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'client', id: entry.by }, 'order-file',
      undefined, 'spend-rule', `${entry.by} set the spend rule: ${
        cap === 'none' ? 'no cap' : `cap USD ${cap}`} until the order `
        + 'is finished');
    deps.write(file, { ...order, spend: entry });
  } finally { await w.close(); }
  console.log(`SPEND ${file}: ${cap === 'none' ? 'no cap' : `cap USD ${
    cap}`} until the order is finished`);
}
