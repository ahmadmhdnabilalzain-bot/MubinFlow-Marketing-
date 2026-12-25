// What follows the director's "changes-asked" (LEDGER 4kf, 4kp): the
// maker remakes once, only what the points name, and the step is judged
// again; still not right, the other picture models are tried in turn,
// and after them the step is made without that picture. It never stays
// held. The client is told by the order's own job.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readOrder } from './card-record.mjs';
import { refusedBy } from './flow-step.mjs';
import { writeOrderFile } from './hand-edit.mjs';
import { guidelinesOf } from './plan-guidelines.mjs';
import { config as premakeConfig } from './pre-make.mjs';
import { openCall } from './paid-job.mjs';
import { composeStep } from './picture-composed.mjs';
import { excused, isOutage } from './picture-outage.mjs';
import { otherModels } from './picture-models.mjs';
import { asksClient, closeReads, freshRead, openRead, readHeard, roadLine }
  from './second-read.mjs';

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
  return listed.length ? listed.map((l) => l.slice(2)) : body;
}

const corrected = 'This is a remake. The first picture is sent as the '
  + 'reference: change only what these points name and keep everything '
  + 'else.';
const afresh = 'An earlier picture was refused. Make a new one from the '
  + 'start that answers these points.';

/** The lines the maker adds to its task for a remake; '' otherwise. */
export const remakeTask = (remake) => (remake
  ? `\n\n${remake.previous?.length === 0 ? afresh : corrected}\n`
    + remake.points.map((p) => `- ${p}`).join('\n') : '');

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

async function remake({ file, step, order, made, flow, jobNumber, deps,
  sign }, points) {
  if (!deps.make) return otherWays({ file, step, flow, jobNumber, deps,
    sign, made }, points);
  // the one remake is on the order before it is paid: a failed or
  // unconnected one is never paid again, the other ways follow
  const now = readOrder(file);
  if (now.remakeTried?.includes(step)) {
    return otherWays({ file, step, flow, jobNumber, deps, sign, made },
      points);
  }
  writeOrderFile(file, { ...now,
    remakeTried: [...(now.remakeTried ?? []), step] });
  const out = await makeOne(deps, { step, order, file, jobNumber,
    guidelines: guidelinesOf(premakeConfig()),
    remake: { points, previous: made.files } });
  if (out?.refused) {
    if (!out.outage || excused(file, step, 'remake')) {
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

/** One new picture with another model, told why the others were refused.
 * The model is on the order before it is paid, so each is tried once.
 * False when this one gave no picture to judge. */
async function withModel({ file, step, flow, jobNumber, deps }, model,
  points) {
  const order = readOrder(file);
  writeOrderFile(file, { ...order, modelsTried: { ...order.modelsTried,
    [step]: [...order.modelsTried?.[step] ?? [], model] } });
  try {
    const out = await makeOne(deps, { step, order, file, jobNumber, model,
      guidelines: guidelinesOf(premakeConfig()),
      remake: { points, previous: [] } });
    if (out?.refused) {
      if (!out.outage || excused(file, step, model)) {
        writeOrderFile(file, { ...readOrder(file),
          modelsTried: order.modelsTried ?? {} });
      }
      return out;
    }
    return out?.ok !== false && await fileRemade(file, step,
      out.records[0], flow, roundOf(order, step) + 1) === null;
  } catch (e) {
    console.warn(`${step}: ${model} made no picture: ${e.message}`);
    return false;
  }
}

/** A second read's talk, heard by the director's next reading. */
export async function heard(file, step, v, deps) {
  const order = readOrder(file);
  const ask = deps.talkAsk && ((i) => deps.talkAsk(i, step));
  if (await readHeard(order, step, 'creative-director', v, ask)) {
    writeOrderFile(file, order);
  }
}

/** No further picture: the director says whether that settles it. */
async function withoutPicture(file, step, deps) {
  const order = readOrder(file);
  const open = (order.talks ?? []).find((t) => t.state !== 'confirmed'
    && t.id.startsWith(`second-read:${step}:`));
  if (!open || !deps.talkAsk) return;
  const ask = (i) => deps.talkAsk(i, step);
  const v = await ask({ kind: 'confirm', seat: 'creative-director',
    artifact: step, question: open.question,
    decision: 'The step is made without that picture.' });
  await readHeard(order, step, 'creative-director', v, ask);
  await closeReads(order, step, ask);
  writeOrderFile(file, order);
}

/** Refused after the remake: the other models in turn, one a pass, then
 * the step without the picture. It never stays held. */
async function otherWays(ctx, points) {
  const { file, step, deps, made, sign, flow } = ctx;
  const tried = () => readOrder(file).modelsTried?.[step] ?? [];
  const left = () => (deps.make && !made?.composed
    ? otherModels().filter((m) => !tried().includes(m)) : []);
  for (let model = left()[0]; model; model = left()[0]) {
    const got = await withModel(ctx, model, points);
    if (got?.refused) return notYet(step, got);
    if (got) {
      return { ok: false, code: 'not-connected', message: `${step}: made `
        + `with ${model}, waits for the creative director's review` };
    }
  }
  await withoutPicture(file, step, deps);
  return composeStep({ file, step, sign, fileRemade: (rec) => fileRemade(
    file, step, rec, flow, rec.round) }, points);
}

/** Refused twice: the shared fresh read picks the road the next maker is
 * told, or the question only the client can answer (LEDGER 4er). */
async function afterSecond(ctx, points) {
  const { file, step, deps } = ctx;
  if (!deps.secondRead) return otherWays(ctx, points);
  if (!deps.talkAsk) {
    throw new Error(`second read of ${step}: no seat to end its talk `
      + '(LEDGER 5dg)');
  }
  const order = readOrder(file);
  const had = (order.approvals ?? []).find((a) => a.kind === 'second-read'
    && a.artifact === step);
  let choice = had;
  if (!had) {
    ({ choice } = await freshRead({ artifact: step, order,
      seat: 'creative-director', reasons: points, ask: deps.secondRead,
      root: deps.root, job: ctx.jobNumber }));
    await openRead(order, step, 'creative-director', 'generation-specialist',
      roadLine('creative-director', choice));
    writeOrderFile(file, order);
  }
  if (choice.road === 'ask-client' && !had?.answer) {
    return { ok: false, code: 'failed', message: asksClient(choice) };
  }
  const line = had?.answer ? `The client answered "${had.words}": ${
    had.answer}` : roadLine('creative-director', choice);
  return otherWays(ctx, [line, ...points]);
}

/** `ctx`: { file, step, order, made, review, flow, jobNumber, deps,
 * sign }; `sign(made)` signs the step as the director's seat does. */
export async function afterChanges(ctx) {
  const points = pointsOf(ctx.review);
  await heard(ctx.file, ctx.step, { settled: false,
    words: points.join('; ') || 'changes asked' }, ctx.deps);
  if (roundOf(ctx.order, ctx.step) < 2) return remake(ctx, points);
  return afterSecond(ctx, points);
}
