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
import { openCall } from './paid-job.mjs';
import { excused, isOutage, mayHaveBilled } from './picture-outage.mjs';
import { writeAtomic } from './atomic-write.mjs';

const makes = (order, step) => (order.records ?? []).filter((r) =>
  r.artifact === step && r.kind === 'make');
/** Which picture of the step this is: 1 the first, 2 the remade one. */
export const roundOf = (order, step) => makes(order, step).length;

/** The review's change points: its "- " lines, else its reasons. */
export function pointsOf(review) {
  const body = review.split('\n---\n')[0].split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !/^(VERDICT|Version):/i.test(l));
  const listed = body.filter((l) => l.startsWith('- '));
  return listed.length ? listed.map((l) => l.slice(2))
    : body.filter((l) => !l.startsWith('{'));
}

const corrected = 'This is a remake. The first picture is sent as the '
  + 'reference: change only what these points name and keep everything '
  + 'else.';

/** The lines the maker adds to its task for a remake; '' otherwise. */
export const remakeTask = (remake) => (remake
  ? `\n\n${corrected}\n`
    + remake.points.map((p) => `- ${p}`).join('\n') : '');

export const remakeRefs = (remake) => (remake?.previous ?? []).map((f) =>
  ({ label: 'the picture to correct', bytes:
    fs.readFileSync(path.resolve(f)) }));

/** Files the remade record as round 2 by the flow's own `step`. */
export async function fileRemade(file, step, rec, flow, round = 2) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'remake-'));
  try {
    const recFile = path.join(dir, 'record.json');
    writeAtomic(recFile, JSON.stringify({ ...rec, round,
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

/** Buys the one new picture. It is on the order before it is paid, so a
 * failed or unconnected one is never paid again. */
export async function remake({ file, step, order, made, flow, jobNumber,
  deps }, points) {
  const now = readOrder(file);
  if (!makeLeft(now, step, deps)) {
    return { ok: false, code: 'failed',
      message: `${step}: no new picture is left to buy` };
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

/** `ctx`: { file, step, order, made, review, flow, jobNumber, deps }:
 * a refusal with the new picture still to be bought. */
export async function afterChanges(ctx) {
  return remake(ctx, pointsOf(ctx.review));
}
