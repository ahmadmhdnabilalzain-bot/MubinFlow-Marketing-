// The owner's one-use lift of the review hold for a generation step
// (LEDGER 4yv, 4ts). The social order names the piece it is making with
// `inPiece`; while the hold stands, the loop's review runs only under an
// entry of `reviewHold.lifts` that names that order, piece, version,
// step and seat, and quotes the owner. The claim is a file made once, in
// the repository's folder of the order (so no other working folder can
// spend it again) and beside the order's job. Any doubt stays held.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ledgerSays } from './review-lift.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const store = new AsyncLocalStorage();

/** Runs `fn` as the making of one piece: { order, piece, runsDir }. */
export const inPiece = (ctx, fn) => store.run({ ...ctx, seen: {} }, fn);

/** Runs `fn` as the making of one step of an order's site: { order,
 * artifact, runsDir }. */
export const inStep = (ctx, fn) => store.run({ ...ctx, seen: {} }, fn);

/** The order a site's step is made for: its own id, else the name of
 * the job folder that holds its order.json. */
export const orderIdOf = (order, file) => String(order.orderId
  ?? path.basename(path.dirname(path.resolve(file))));

/** The piece or step being made now, or undefined. */
export const makingNow = () => store.getStore();

/** The seat whose work a generation of this kind is. */
const seatOf = (kind) => (kind === 'social' ? 'copywriter'
  : 'generation-specialist');

/** The step's name: the kind, numbered from the second in one piece. */
function stepOf(ctx, kind) {
  ctx.seen[kind] = (ctx.seen[kind] ?? 0) + 1;
  return ctx.seen[kind] === 1 ? kind : `${kind}-${ctx.seen[kind]}`;
}

/** 1 + the lifts already claimed for this step of this piece. */
function versionOf(dirs, stem) {
  let v = 1;
  while (dirs.some((d) => fs.existsSync(path.join(d,
    `${stem}-v${v}.lift.json`)))) v++;
  return v;
}

/** Spends the entry: false when the claim cannot be made as new. */
function claim(dirs, name, body) {
  try {
    // an order's own job folder is one folder, claimed once
    for (const d of new Set(dirs.map((x) => path.resolve(x)))) {
      fs.mkdirSync(d, { recursive: true });
      fs.writeFileSync(path.join(d, name), body, { flag: 'wx' });
    }
    return true;
  } catch { return false; }
}

const said = (v) => typeof v === 'string' && v.trim() !== '';

const oneStep = (e, step) => e.artifact === step.artifact
  && e.version === step.version && e.step === step.step
  && e.agent === step.agent;
/** The owner lifted the hold for named pieces of an order, not for one
 * review (4yv): a retry or a crash does not need their word again. Each
 * use is still filed. */
const itsPiece = (e, step) => Array.isArray(e.pieces)
  && e.pieces.some((p) => step.artifact === `social-piece-${p}`);
/** The same for named steps of an order's site ("allow all", 4yq). */
const itsStep = (e, step) => Array.isArray(e.artifacts)
  && e.artifacts.includes(step.artifact);

const names = (e, step) => e?.lifted_by === 'owner' && said(e.date)
  && said(e.words) && said(e.order) && e.order === step.order
  && (oneStep(e, step) || itsPiece(e, step) || itsStep(e, step));

/** True when the owner's lift opens the generations of this step. */
export const stepLifted = (cfg, order, artifact, root) =>
  (cfg.reviewHold?.lifts ?? []).some((e) => Array.isArray(e.artifacts)
    && names(e, { order, artifact }) && ledgerSays(e.ledger, e.words, root));

/** Claims the lift for the running generation, as { ledger, words }, or
 * null when it stays held. */
export function claimGeneration(cfg, job, root) {
  const ctx = store.getStore();
  if (!ctx) return null;
  // a job may name its own step and seat (the order's design agent)
  const kind = job.liftStep ?? job.kind;
  const step = { order: ctx.order,
    artifact: ctx.artifact ?? `social-piece-${ctx.piece}`,
    step: stepOf(ctx, kind), agent: job.seat ?? seatOf(kind) };
  const stem = `${step.artifact}-${step.step}`;
  // one order id names one folder: no path of its own
  if (!/^[\w-]+$/.test(ctx.order)) return null;
  // the order's own folder can be the job's: one claim, not two
  const dirs = [...new Set([path.join(root ?? ROOT, 'jobs', ctx.order,
    'lifts'), ctx.runsDir].map((d) => path.resolve(d)))];
  step.version = versionOf(dirs, stem);
  const e = (cfg.reviewHold?.lifts ?? []).find((x) => names(x, step)
    && ledgerSays(x.ledger, x.words, root));
  if (!e) return null;
  const lift = { ledger: e.ledger, words: e.words };
  return claim(dirs, `${stem}-v${step.version}.lift.json`,
    JSON.stringify({ ...step, ...lift })) ? lift : null;
}
