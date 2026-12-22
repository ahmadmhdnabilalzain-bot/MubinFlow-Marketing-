// What follows the director's "changes-asked" (LEDGER 4kf, 4kp): the
// maker remakes once, only what the points name, and the step is judged
// again; still not right, it is held with the pictures and the points,
// and a day later made afresh once. Nothing here signs anything or
// tells the client anything.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { docsDir, readOrder } from './card-record.mjs';
import { refusedBy } from './flow-step.mjs';
import { writeOrderFile } from './hand-edit.mjs';
import { guidelinesOf } from './plan-guidelines.mjs';
import { config as premakeConfig } from './pre-make.mjs';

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

/** The lines the maker adds to its task for a remake; '' otherwise. */
export const remakeTask = (remake) => (remake
  ? '\n\nThis is a remake. The first picture is sent as the reference: '
    + 'change only what these points name and keep everything else.\n'
    + remake.points.map((p) => `- ${p}`).join('\n') : '');

export const remakeRefs = (remake) => (remake?.previous ?? []).map((f) =>
  ({ label: 'the picture to correct', bytes:
    fs.readFileSync(path.resolve(f)) }));

/** Files the remade record as round 2 by the flow's own `step`. */
async function fileRemade(file, step, rec, flow, round = 2) {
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

async function remake({ file, step, order, made, flow, jobNumber, deps },
  points) {
  if (!deps.make) return { ok: false, code: 'not-connected', message:
    `${step}: changes asked, and no maker is connected to remake it` };
  // the one remake is on the order before it is paid: a failed or
  // unconnected one is never paid again, it is held from here
  const now = readOrder(file);
  if (now.remakeTried?.includes(step)) {
    return hold({ file, step, flow, jobNumber, deps }, points);
  }
  writeOrderFile(file, { ...now,
    remakeTried: [...(now.remakeTried ?? []), step] });
  const out = await deps.make({ step, order, file, jobNumber,
    guidelines: guidelinesOf(premakeConfig()),
    remake: { points, previous: made.files } });
  if (out?.ok === false) return out;
  const refused = await fileRemade(file, step, out.records[0], flow);
  return refused ?? { ok: false, code: 'not-connected', message: `${step}: `
    + 'remade once, waits for the creative director\'s second review' };
}

/** How long a twice-refused picture rests before its one fresh start. */
export const FRESH_AFTER_MS = 24 * 3_600_000;

/** The one way out of the hold that costs money: a day after it, one
 * new picture made from the start (not a correction), judged like any
 * other. It is on the order before it is paid, so there is never a
 * second. Null while the day is not over or when it is used up. */
async function fresh({ file, step, order, flow, jobNumber, deps }) {
  const now = (deps.now ?? Date.now)();
  const since = order.refusedAt?.[step];
  if (!since || !deps.make || order.freshTried?.includes(step)
    || now - Date.parse(since) < FRESH_AFTER_MS) return null;
  writeOrderFile(file, { ...order,
    freshTried: [...(order.freshTried ?? []), step] });
  const out = await deps.make({ step, order, file, jobNumber,
    guidelines: guidelinesOf(premakeConfig()) });
  if (out?.ok === false) return out;
  const refused = await fileRemade(file, step, out.records[0], flow,
    roundOf(order, step) + 1);
  return refused ?? { ok: false, code: 'not-connected', message: `${step}: `
    + 'made afresh, waits for the creative director\'s review' };
}

/** Held: the time it was first refused is kept, the fresh start tried
 * when due, else both pictures and the points are filed. */
async function hold(ctx, points) {
  const { file, step, deps } = ctx;
  const order = readOrder(file);
  if (!order.refusedAt?.[step]) {
    writeOrderFile(file, { ...order, refusedAt: { ...order.refusedAt,
      [step]: new Date((deps.now ?? Date.now)()).toISOString() } });
  }
  return await fresh({ ...ctx, order: readOrder(file) })
    ?? kept({ file, step, order: readOrder(file),
      final: !deps.make || Boolean(order.freshTried?.includes(step)) },
    points);
}

/** The pictures and the points, filed with the order as a record. */
function kept({ file, step, order, final }, points) {
  const pictures = makes(order, step).flatMap((r) => r.files);
  const out = path.join(docsDir(file), `${step}-held.md`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, [`# ${step}: held`, '', 'Pictures, oldest '
    + 'first:', ...pictures.map((p) => `- ${p}`), '',
  'What the creative director still asks:',
  ...points.map((p) => `- ${p}`), ''].join('\n'));
  return { ok: false, code: 'not-connected', message: `${step}: the `
    + 'creative director still asks for changes after the remake',
  team: { pictures: pictures.map((p) => path.basename(p)), points,
    final } };
}

/** `ctx`: { file, step, order, made, review, flow, jobNumber, deps }. */
export async function afterChanges(ctx) {
  const points = pointsOf(ctx.review);
  return roundOf(ctx.order, ctx.step) < 2 ? remake(ctx, points)
    : hold(ctx, points);
}
