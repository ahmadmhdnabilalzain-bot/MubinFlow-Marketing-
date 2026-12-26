// What follows the director's "changes-asked": the maker makes the picture
// once more, only what the points name, and it is judged anew. There is no
// third paid make and nothing is delivered without the picture: after that
// the manager above both rules, and else the step is held with its row
// (picture-talk.mjs).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readOrder } from './card-record.mjs';
import { refusedBy } from './flow-step.mjs';
import { writeOrderFile } from './hand-edit.mjs';
import { guidelinesOf } from './plan-guidelines.mjs';
import { config as premakeConfig } from './pre-make.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { changedSince } from './work-print.mjs';
import { openCall } from './paid-job.mjs';
import { excused, isOutage, mayHaveBilled } from './picture-outage.mjs';

const makes = (order, step) => (order.records ?? []).filter((r) =>
  r.artifact === step && r.kind === 'make');
/** Which picture of the step this is: 1 the first, 2 the remade one. */
export const roundOf = (order, step) => makes(order, step).length;

const corrected = 'This is a remake. The first picture is sent as the '
  + 'reference: change only what the words below name and keep everything '
  + 'else.';

/** The lines the maker adds to its task for a remake; '' otherwise. */
export const remakeTask = (remake) => (remake
  ? `\n\n${corrected}\n`
    + remake.points.join('\n\n') : '');

export const remakeRefs = (remake) => (remake?.previous ?? []).map((f) =>
  ({ label: 'the picture to correct', bytes:
    fs.readFileSync(path.resolve(f)) }));

/** Files the remade record as round 2 by the flow's own `step`. */
export async function fileRemade(file, step, rec, flow, round = 2) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'remake-'));
  try {
    const recFile = path.join(dir, 'record.json');
    fs.writeFileSync(recFile, JSON.stringify({ ...rec, round,
      returns: round - 1 }));
    const why = await refusedBy(flow, ['step', file, recFile]);
    if (roundOf(readOrder(file), step) === round) return null;
    const held = why.find((w) => w.startsWith('held'));
    return { ok: false, code: held ? 'not-connected' : 'failed', message:
      `${step}: the flow refused the remade picture: ${why.join(' | ')
        || 'no reason given'}` };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** The gateway refused the call (cap, hold): nothing was sent, so it says
 * nothing about the model; nor does a provider that is out. */
const notSent = (why) => /usage refused/.test(String(why?.message ?? why));
const notYet = (step, { refused, outage, open }) => ({ ok: false,
  code: 'not-connected', message: `${step}: ${outage
    ? 'the provider was out' : open ? 'a paid picture is not settled'
      : 'the picture call was not sent'}: ${
    String(refused?.message ?? refused)}` });
// a paid call still open tries no model: nothing is bought beside it
const heldBack = (why) => (notSent(why) ? { refused: why }
  : openCall(why) ? { refused: why, open: true }
    : isOutage(why) ? { refused: why, outage: true } : null);

/** `deps.make`, with a refusal or an outage returned as `{ refused }`. */
async function makeOne(deps, ask) {
  try {
    const out = await deps.make(ask);
    return (out?.ok === false && heldBack(out)) || out;
  } catch (e) {
    const held = heldBack(e);
    if (held) return held;
    throw e;
  }
}

/** True while the step's one new picture is still to be bought: never a
 * third paid make. */
export const makeLeft = (order, step, deps) => Boolean(deps.make)
  && !makeSpent(order, step);
export const makeSpent = (order, step) => roundOf(order, step) >= 2
  || Boolean(order.remakeTried?.includes(step));

/** The prints a ruling on the step's picture still waits on. */
const ruledPrints = (order, step) => order.talks?.findLast((t) => t.id
  .split('#')[0] === `${step}/picture` && t.prints && !t.acted)?.prints;

/** A step whose picture file is gone, or is not the one ruled on, holds
 * with one row naming it, which the order's clock asks again: nothing is
 * made from a name alone or from other bytes. Gives the reason, or null
 * where every file is as it was and the row is gone. */
export function fileGone(file, step, made, order) {
  const gone = made.files.filter((f) => !fs.existsSync(path.resolve(f)));
  const changed = gone.length ? { name: gone.map((f) => path.basename(f))
    .join(', '), how: 'is missing' }
    : changedSince(ruledPrints(readOrder(file), step));
  const matter = `${step}/file`;
  if (!changed) {
    rowGone(file, matter);
    return null;
  }
  const why = `held: ${changed.name} ${changed.how}; it goes on when the `
    + 'file is back as it was or a new version is filed';
  fileHeld(file, { order, matter, seat: 'creative-director',
    why: `${step}: ${why}`, clock: true });
  return why;
}

/** Buys the one new picture. It is on the order before it is paid, so a
 * failed or unconnected one is never paid again. */
export async function remake({ file, step, order, made, flow, jobNumber,
  deps }, points) {
  const now = readOrder(file);
  if (!makeLeft(now, step, deps)) {
    return { ok: false, code: 'failed',
      message: `${step}: no new picture is left to buy` };
  }
  const gone = fileGone(file, step, made, jobNumber ?? order.jobNumber
    ?? order.orderId);
  if (gone) {
    return { ok: false, code: 'not-connected',
      message: `${step}: ${gone}` };
  }
  writeOrderFile(file, { ...now,
    remakeTried: [...(now.remakeTried ?? []), step] });
  const out = await makeOne(deps, { step, order, file, jobNumber,
    guidelines: guidelinesOf(premakeConfig()),
    remake: { points, previous: made.files } });
  if (out?.refused) {
    if (!out.outage || !mayHaveBilled(out.refused)
      || excused(file, step, 'remake')) {
      writeOrderFile(file, { ...readOrder(file),
        remakeTried: now.remakeTried ?? [] });
    }
    return notYet(step, out);
  }
  if (out?.ok === false) return out;
  const refused = await fileRemade(file, step, out.records[0], flow);
  return refused ?? { ok: false, code: 'not-connected', message: `${step}: `
    + 'remade once, waits for the creative director\'s second review' };
}
