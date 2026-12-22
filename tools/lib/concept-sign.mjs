// The creative director's sign-off of a concept the director's review has
// approved, filed by the flow's own `step` with no hand in between
// (LEDGER 4ld, 4yg). A missing, held or changes-asked review signs
// nothing (4ua), nor does a concept changed since its review: the order
// waits and says why.
import fs from 'node:fs';
import path from 'node:path';
import { docsDir, readOrder } from './card-record.mjs';
import { markOf } from './make-util.mjs';
import { verdictOf } from './make-rules.mjs';
import { directorSignOff } from './visual-flow-make.mjs';

const ART = 'website-concept';
const fail = (code, message) => ({ ok: false, code, message });
const textOf = (f) => (f && fs.existsSync(f)
  ? fs.readFileSync(f, 'utf8') : '');

/** The concept's make record still waiting for its signature, or null. */
export const unsigned = (order) => ((order.signed ?? []).includes(ART)
  ? null : (order.records ?? []).find((r) => r.artifact === ART
    && r.kind === 'make') ?? null);

/** Runs the flow and keeps what it refused, still printed. */
async function refusedBy(flow, argv) {
  const refused = [];
  const log = console.log;
  console.log = (...a) => {
    const line = a.join(' ');
    if (line.startsWith('REFUSED ')) refused.push(line.slice(8));
    log(...a);
  };
  process.exitCode = 0;
  try { await flow.main(argv); } finally {
    console.log = log;
    process.exitCode = 0;
  }
  return refused;
}

export async function signConcept({ file, flow }) {
  const order = readOrder(file);
  if ((order.signed ?? []).includes(ART)) return { ok: true };
  const made = unsigned(order);
  const review = textOf(made?.reviewFile);
  const verdict = verdictOf(review.split('\n---\n\nFiles sent')[0].trim());
  if (verdict !== 'approved') {
    return fail('not-connected', `${ART}: waits for the creative `
      + `director's approved review (verdict: ${verdict ?? 'none'})`);
  }
  const doc = path.resolve(made.files[0]);
  const text = textOf(doc);
  if (made.docMark !== markOf(text)) {
    return fail('not-connected', `${ART}: the concept changed since its `
      + 'review; it is not signed');
  }
  const { version } = JSON.parse(text).envelope;
  const recFile = path.join(docsDir(file), `${ART}-sign-off.json`);
  fs.writeFileSync(recFile, JSON.stringify(directorSignOff(order, made, {
    version, model: /^Model: (\S+)\s*$/m.exec(review)?.[1] }), null, 2));
  const why = await refusedBy(flow, ['step', file, recFile, '--doc', doc]);
  if ((readOrder(file).signed ?? []).includes(ART)) return { ok: true };
  // an owner hold is a wait: it is never lifted or routed around here
  const held = why.find((w) => w.startsWith('held'));
  return held ? fail('not-connected', `${ART}: ${held}`)
    : fail('failed', `${ART}: the flow refused the director's sign-off: `
      + (why.join(' | ') || 'no reason given'));
}
