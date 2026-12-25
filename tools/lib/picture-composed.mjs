// Every picture model refused: the piece or section is made without that
// picture, as a designed composition from the brand's type and marks and
// the filed screens and photographs, which the site build lays out when
// the step holds no picture. Nothing is left held; no paid call is made.
import fs from 'node:fs';
import path from 'node:path';
import { docsDir, readOrder } from './card-record.mjs';
import { JUDGED_STEPS } from './judge-seat.mjs';

export const COMPOSED = 'composed';

const note = (step, pictures, points) => [`# ${step}: composed`, '',
  'Made without a new picture: a designed composition from the brand\'s',
  'type and marks and the filed screens and photographs.', '',
  'Pictures that were not used, oldest first:',
  ...pictures.map((p) => `- ${p}`), '',
  'What the creative director asked of them:',
  ...points.map((p) => `- ${p}`), ''].join('\n');

/** The make record of the composition: the last one's, with the note in
 * place of the pictures. */
function composedRecord(file, step, makes, points) {
  const out = path.join(docsDir(file), `${step}-composed.md`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const unused = makes.flatMap((r) => r.files)
    .map((f) => path.basename(f));
  fs.writeFileSync(out, note(step, unused, points));
  const { loop: _loop, ...last } = makes.at(-1);
  return { ...last, files: [path.relative(process.cwd(), out)],
    composed: true, model: COMPOSED, costUsd: 0,
    round: makes.length + 1, returns: makes.length };
}

/** True for the sign-off of a composition that holds no picture: there is
 * nothing to judge, so no review is owed. The finished site is still
 * seen whole, by its own checks and by the client. */
export function composedSign(order, rec) {
  const made = (order?.records ?? []).findLast((r) =>
    r.artifact === rec?.artifact && r.kind === 'make');
  const note = `${rec?.artifact}-composed.md`;
  return rec?.kind === 'sign-off' && JUDGED_STEPS.includes(rec.artifact)
    && made?.composed === true && [made, rec].every((r) =>
    r.files?.length === 1 && path.basename(r.files[0]) === note);
}

const makesOf = (file, step) => (readOrder(file).records ?? [])
  .filter((r) => r.artifact === step && r.kind === 'make');

/** True where the step's last make is the composition. */
export const isComposed = (file, step) =>
  Boolean(makesOf(file, step).at(-1)?.composed);

/** Files the composition once; the refusal of the flow, else nothing. */
export async function fileComposed({ file, step, fileRemade }, points) {
  if (isComposed(file, step)) return null;
  return fileRemade(composedRecord(file, step, makesOf(file, step), points));
}

/** Files the composition once and signs the step with `sign`. */
export async function composeStep({ file, step, sign, fileRemade },
  points) {
  const refused = await fileComposed({ file, step, fileRemade }, points);
  if (refused) return refused;
  const done = await sign(makesOf(file, step).at(-1));
  return done.ok ? { ok: true, composed: true } : done;
}
