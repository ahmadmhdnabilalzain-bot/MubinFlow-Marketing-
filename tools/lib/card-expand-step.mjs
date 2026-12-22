// The picked card written out in full (LEDGER 4yg): one concept, for the
// pick alone. The writing itself is `deps.expand({ order, card, pick,
// file, jobNumber }) -> { concept, costUsd, model }`; with none joined
// the step is held and says so. The document it files is the website
// concept the later steps read, holding that one concept.
import fs from 'node:fs';
import path from 'node:path';
import { journaled } from './call-journal.mjs';
import { signConcept, unsigned } from './concept-sign.mjs';
import { docsDir, fileDoc, fileStep, readOrder } from './card-record.mjs';
import { pickedIdOf } from './concept-set.mjs';

const ROLE = 'creative-director';
const fail = (code, message) => ({ ok: false, code, message });

/** The filed card of an id, its slots filled. */
export function filedCard(file, id) {
  const rec = JSON.parse(fs.readFileSync(path.join(docsDir(file),
    'concept-cards.json'), 'utf8'));
  return rec.kept.find((k) => k.id === id)?.filled;
}

/** A refusal is not journalled: it is asked again on the next run (the
 * owner's lift may have come), never replayed. */
async function answered(dir, expand, req) {
  const ask = journaled(dir, 'expand', async (q) => {
    const answer = await expand(q);
    if (answer.ok !== false) return answer;
    throw Object.assign(new Error('refused'), { answer });
  });
  try { return await ask(req); } catch (e) {
    if (e.answer) return e.answer;
    throw e;
  }
}

export async function cardExpandStep({ file, deps, jobNumber, flow }) {
  const order = readOrder(file);
  // made already and not yet signed: sign it, never make it again
  if (unsigned(order)) return signConcept({ file, flow });
  const pick = pickedIdOf(order);
  const card = pick && filedCard(file, pick);
  if (!card) return fail('failed', 'website-concept: no picked card');
  if (!deps.expand) {
    return fail('not-connected', 'website-concept: no expander of the '
      + 'picked card is joined (cards-expand)');
  }
  const dir = path.join(docsDir(file), 'journal', `expand-${pick}`);
  const made = await answered(dir, (q) => deps.expand(q, flow),
    { order, card, pick, file, jobNumber });
  if (made.ok === false) return fail(made.code, made.message);
  // the flow's own `make` files the record and the document itself
  if (made.filed) return signConcept({ file, flow });
  const body = { landingConcepts: [{ ...made.concept, id: pick }] };
  const doc = fileDoc(file, 'website-concept', { envelope: {
    artifact: 'website-concept' }, body });
  fileStep(file, 'website-concept', { role: ROLE, model: made.model,
    files: [doc], costUsd: made.costUsd, design: pick });
  return { ok: true };
}
