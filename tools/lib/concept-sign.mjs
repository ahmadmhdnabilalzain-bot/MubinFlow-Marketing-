// The creative director's sign-off of a concept the director's review has
// approved, filed by the flow's own `step` with no hand in between
// (LEDGER 4ld, 4yg). A missing, held or changes-asked review signs
// nothing (4ua), nor does a concept changed since its review: the order
// waits and says why.
import { signedNow } from './hand-over-round.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { docsDir, readOrder } from './card-record.mjs';
import { refusedBy, unsignedResult } from './flow-step.mjs';
import { markOf } from './make-util.mjs';
import { passedReview, scoreOf, verdictOf }
  from './make-rules.mjs';
import { directorSignOff } from './visual-flow-records.mjs';
import { writeAtomic } from './atomic-write.mjs';

const ART = 'website-concept';
const fail = (code, message) => ({ ok: false, code, message });
const textOf = (f) => (f && fs.existsSync(f)
  ? fs.readFileSync(f, 'utf8') : '');

/** The concept's make record still waiting for its signature, or null. */
export const unsigned = (order) => (signedNow(order, ART)
  ? null : (order.records ?? []).findLast((r) => r.artifact === ART
    && r.kind === 'make') ?? null);

export async function signConcept({ file, flow }) {
  const order = readOrder(file);
  if (signedNow(order, ART)) return { ok: true };
  const made = unsigned(order);
  const review = textOf(made?.reviewFile);
  const said = review.split('\n---\n\nFiles sent')[0].trim();
  if (!passedReview(said)) {
    return fail('not-connected', `${ART}: waits for the creative `
      + `director's approved review (verdict: ${verdictOf(said) ?? 'none'
      }, score: ${scoreOf(said) ?? 'none'}; 90 or more needed)`);
  }
  const doc = path.resolve(made.files[0]);
  const text = textOf(doc);
  if (made.docMark !== markOf(text)) {
    return fail('not-connected', `${ART}: the concept changed since its `
      + 'review; it is not signed');
  }
  const { version } = JSON.parse(text).envelope;
  const recFile = path.join(docsDir(file), `${ART}-sign-off.json`);
  writeAtomic(recFile, JSON.stringify(directorSignOff(order, made, {
    version, model: /^Model: (\S+)\s*$/m.exec(review)?.[1] }), null, 2));
  const why = await refusedBy(flow, ['step', file, recFile, '--doc', doc]);
  if (signedNow(readOrder(file), ART)) return { ok: true };
  return unsignedResult(ART, why);
}
