// Every picture model refused: the piece or section is made without that
// picture, as a designed composition from the brand's type and marks and
// the filed screens and photographs, which the site build lays out when
// the step holds no picture. Nothing is left held; no paid call is made.
import fs from 'node:fs';
import path from 'node:path';
import { docsDir, readOrder } from './card-record.mjs';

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

/** Files the composition once and signs the step with `sign`. */
export async function composeStep({ file, step, sign, fileRemade },
  points) {
  const makes = () => (readOrder(file).records ?? []).filter((r) =>
    r.artifact === step && r.kind === 'make');
  if (!makes().at(-1).composed) {
    const refused = await fileRemade(composedRecord(file, step, makes(),
      points));
    if (refused) return refused;
  }
  const done = await sign(makes().at(-1));
  return done.ok ? { ok: true, composed: true } : done;
}
