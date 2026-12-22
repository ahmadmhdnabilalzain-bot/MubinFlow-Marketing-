// The owner's one-use lift of the review hold for a generation step
// (LEDGER 4yv, 4ts). The social order names the piece it is making with
// `inPiece`; while the hold stands, the loop's review runs only under an
// entry of `reviewHold.lifts` that names that order, piece, version,
// step and seat, and quotes the owner. The claim is a file made once,
// beside the order's job: it spends the entry. Any doubt stays held.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { ledgerSays } from './review-lift.mjs';

const store = new AsyncLocalStorage();

/** Runs `fn` as the making of one piece: { order, piece, runsDir }. */
export const inPiece = (ctx, fn) => store.run({ ...ctx, seen: {} }, fn);

/** The seat whose work a generation of this kind is. */
const seatOf = (kind) => (kind === 'social' ? 'copywriter'
  : 'media-generation');

/** The step's name: the kind, numbered from the second in one piece. */
function stepOf(ctx, kind) {
  ctx.seen[kind] = (ctx.seen[kind] ?? 0) + 1;
  return ctx.seen[kind] === 1 ? kind : `${kind}-${ctx.seen[kind]}`;
}

/** 1 + the lifts already claimed for this step of this piece. */
function versionOf(runsDir, stem) {
  let v = 1;
  while (fs.existsSync(path.join(runsDir, `${stem}-v${v}.lift.json`))) v++;
  return v;
}

const said = (v) => typeof v === 'string' && v.trim() !== '';

const names = (e, step) => e?.lifted_by === 'owner' && said(e.date)
  && said(e.words) && e.order === step.order
  && e.artifact === step.artifact && e.version === step.version
  && e.step === step.step && e.agent === step.agent;

/** Claims the lift for the running generation, as { ledger, words }, or
 * null when it stays held. */
export function claimGeneration(cfg, job, root) {
  const ctx = store.getStore();
  if (!ctx) return null;
  const step = { order: ctx.order, artifact: `social-piece-${ctx.piece}`,
    step: stepOf(ctx, job.kind), agent: seatOf(job.kind) };
  const stem = `${step.artifact}-${step.step}`;
  step.version = versionOf(ctx.runsDir, stem);
  const e = (cfg.reviewHold?.lifts ?? []).find((x) => names(x, step)
    && ledgerSays(x.ledger, x.words, root));
  if (!e) return null;
  const lift = { ledger: e.ledger, words: e.words };
  try {
    fs.mkdirSync(ctx.runsDir, { recursive: true });
    fs.writeFileSync(path.join(ctx.runsDir,
      `${stem}-v${step.version}.lift.json`),
    JSON.stringify({ ...step, ...lift }), { flag: 'wx' });
  } catch { return null; }
  return lift;
}
