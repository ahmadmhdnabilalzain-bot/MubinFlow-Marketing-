// LEDGER 4mq: no paid run starts until it is proven it cannot be
// interrupted. The live council refuses to start unless (a) a rehearsal
// of the same order passed within the hour, (b) every input check the
// run would make has passed, (c) the job's cap covers the run's worst
// case, and (d) repair and resume are on. Each is one function here, so
// each has its own test and its own planted fault.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const REHEARSAL_STAMP = 'rehearsal.json';
export const REHEARSAL_VALID_MS = 3600_000;

/** A hash of the order as the council reads it. */
export const orderHash = (input) => crypto.createHash('sha256')
  .update(JSON.stringify(input)).digest('hex');

/** A number in [0, 1) the same every time for the same order, so a
 * run again deals and shuffles as the first did (resume needs it). */
export function seededRng(hash) {
  let a = parseInt(hash.slice(0, 8), 16) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Files that a rehearsal of this order passed, now. */
export function writeStamp(dir, hash, now = Date.now()) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, REHEARSAL_STAMP), JSON.stringify({
    orderHash: hash, passedAt: now, status: 'passed' }));
}

/** (a) Why no rehearsal of this order counts, or null. */
export function stampProblem(dir, hash, now = Date.now()) {
  const f = dir === undefined ? null : path.join(dir, REHEARSAL_STAMP);
  if (f === null || !fs.existsSync(f)) {
    return 'no rehearsal of this order has passed: run the council with '
      + '--rehearse first (a paid run needs one, LEDGER 4mq)';
  }
  const s = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (s.status !== 'passed' || s.orderHash !== hash) {
    return 'the rehearsal on file is not of this order: the order changed '
      + 'since it passed; rehearse again (LEDGER 4mq)';
  }
  if (!(now - s.passedAt <= REHEARSAL_VALID_MS) || now < s.passedAt) {
    return 'the rehearsal on file is more than an hour old: rehearse '
      + 'again (LEDGER 4mq)';
  }
  return null;
}

/** The worst case, seat by seat, as lines to read (--preflight). */
export function worstLines(worst) {
  return [...worst.seats.map((s) => `${s.id}: ${Object.entries(s.asks)
    .map(([p, n]) => `${n} ${p}`).join(', ')} = USD ${s.usd.toFixed(2)}`),
  `${worst.slips.asks} slips at the largest ask = USD ${
    worst.slips.usd.toFixed(2)}`, `total USD ${worst.usd.toFixed(2)} (of which `
    + `both refill rounds USD ${(worst.refills ?? 0).toFixed(2)})`];
}

/** (c) Why the cap does not cover the run's worst case, or null.
 * `held` is what the job has already spent or holds. */
export function capProblem(worst, cap, held = 0) {
  const list = worst.unknown.length === 0 ? [] : [`${worst.unknown.join(
    ', ')} say nothing of their worst case`];
  if (cap === null) list.push('the job holds no cap (order-file/cap.json)');
  else if (worst.usd + held > cap + 1e-9) {
    list.push(`the worst case of the run is USD ${worst.usd.toFixed(2)} `
      + `(${worstLines(worst).join('; ')}) and USD ${held.toFixed(2)} is `
      + `held against the cap of USD ${cap.toFixed(2)}`);
  }
  return list;
}

/** (d) Why repair or resume is off, or nothing. */
export function safetyProblems(opts) {
  return [
    ...(opts['no-repair'] === undefined ? [] : ['repair is off '
      + '(--no-repair): a slip would drop a seat']),
    ...(opts['no-resume'] === undefined ? [] : ['resume is off '
      + '(--no-resume): a fault would cost the whole run']),
    ...(opts['run-dir'] === undefined ? ['resume needs --run-dir: the '
      + 'answers of each round are filed there'] : []),
  ];
}

/** (e) LEDGER 4mj: the makers work from the floor guidelines. Why a
 * run may not start without them (file absent, or none for the
 * order's sector), or null. */
export function floorProblem(input) {
  if (input?.floor?.guidelines?.status === 'written'
    && input.floor.guidelines.items.length > 0) return null;
  return 'floor guidelines (design quality standards) missing: '
    + 'floor-guidelines comes first, run tools/floor-guidelines.mjs '
    + 'first (LEDGER 4mj: the makers work from them)';
}

/** (f) LEDGER 4mv: the council's Google worst case against what is
 * left of the shared Google budget. `g` is { worstUsd, left } (left
 * null: no budget set). Why it does not fit, or null. */
export function budgetCouncilProblem(g) {
  if (!g || g.left === null || g.worstUsd <= g.left + 1e-9) return null;
  return `the Google worst case of the run is USD ${g.worstUsd.toFixed(2)}`
    + ` and only USD ${g.left.toFixed(2)} is left of the shared Google `
    + 'budget (LEDGER 4mv)';
}

/** Everything that stops a paid council from starting; [] when none.
 * `check` carries the facts: input, members, preflight (the run's own
 * input checks), worst (the worst case), cap, held, now. */
export function liveProblems(c) {
  const hash = orderHash(c.input);
  const out = [];
  const stamp = stampProblem(c.opts['run-dir'], hash, c.now);
  if (stamp) out.push(stamp);
  const floor = floorProblem(c.input);
  if (floor) out.push(floor);
  out.push(...c.preflight.map((p) => `input check: ${p}`));
  out.push(...capProblem(c.worst, c.cap, c.held));
  out.push(...safetyProblems(c.opts));
  const g = budgetCouncilProblem(c.google);
  if (g) out.push(g);
  return out;
}
