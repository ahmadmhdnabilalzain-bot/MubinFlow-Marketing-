// What follows the director's "changes-asked" (LEDGER 4kf, 4kp): the
// maker remakes once, only what the points name, and the step is judged
// again; still not right, our team gets both pictures and the points.
// Nothing here signs anything or tells the client anything.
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
async function fileRemade(file, step, rec, flow) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'remake-'));
  try {
    const recFile = path.join(dir, 'record.json');
    fs.writeFileSync(recFile, JSON.stringify({ ...rec, round: 2,
      returns: 1 }));
    const why = await refusedBy(flow, ['step', file, recFile]);
    if (roundOf(readOrder(file), step) === 2) return null;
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
  // unconnected one is never paid again, our team takes it from here
  const now = readOrder(file);
  if (now.remakeTried?.includes(step)) {
    return forTeam({ file, step, order: now }, points);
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

/** Both pictures and the points, filed where our team reads them. */
function forTeam({ file, step, order }, points) {
  const pictures = makes(order, step).flatMap((r) => r.files);
  const out = path.join(docsDir(file), `${step}-team.md`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, [`# ${step}: for our team`, '', 'Pictures, first '
    + 'then remade:', ...pictures.map((p) => `- ${p}`), '',
  'What the creative director still asks:',
  ...points.map((p) => `- ${p}`), ''].join('\n'));
  return { ok: false, code: 'not-connected', message: `${step}: the `
    + 'creative director still asks for changes after the remake',
  team: { pictures: pictures.map((p) => path.basename(p)), points } };
}

/** `ctx`: { file, step, order, made, review, flow, jobNumber, deps }. */
export async function afterChanges(ctx) {
  const points = pointsOf(ctx.review);
  return roundOf(ctx.order, ctx.step) < 2 ? remake(ctx, points)
    : forTeam(ctx, points);
}
