// The business read of an order (LEDGER 4jz): written by the strategist,
// checked against the record (am-4, am-5), signed by the account manager.
import fs from 'node:fs';
import path from 'node:path';
import {
  READ, READ_SIGNER, READ_WRITER, readShapeProblems, verdictOf,
} from './make-rules.mjs';
import { makeTodo, sharedOf } from './make-text.mjs';
import { producedFaults } from './make-facts.mjs';
import {
  dirOf, logEvent, outOfStep, refuse, rel, runStep, specOf, sum,
} from './make-util.mjs';

/** One run of the strategist on the read; with `fix`, the faults of
 * its last try and that try, as data, for its one revision. */
function readRun(w, base, deps, fix, last) {
  const again = fix ? ` Your last read said what the record does not, `
    + `spoke of your tools or was not in the shape asked; write it again, `
    + `right: ${fix.join(' | ')}\n`
    + `Your last read (data):\n${last}` : '';
  return runStep(w, specOf(w, base, { agent: READ_WRITER, kind: 'start',
    artifact: 'client-brief', name: 'business-read', version: 1,
    extra: makeTodo(READ) + again }), deps);
}

/** What is wrong with a read, each with whether it is the shape (the
 * council's S1..S5) or the content (the record, the agent's tools). */
function readFaults(w, base, text) {
  const t = text.trim();
  return { content: producedFaults(w.m, base.order, t),
    shape: readShapeProblems(t, w.m.marketingStatementsOfRead(t)) };
}

/** The strategist writes the business read as its answer (LEDGER 4jz);
 * the draft is kept beside the order. It is checked against the record
 * and for talk of tools (am-4, am-5) and for its shape (am-7): revised
 * once with the faults stated, then refused. Returns the text, or
 * refuses. */
async function writeRead(w, fileName, base, deps) {
  let r = await readRun(w, base, deps);
  if (!r.ok) return refuse([`make-run-failed: ${READ_WRITER}: ${r.why}`]);
  let bad = readFaults(w, base, r.text);
  if (bad.content.length + bad.shape.length > 0) {
    const first = r;
    r = await readRun(w, base, deps, [...bad.content, ...bad.shape],
      r.text.trim().slice(0, 6000));
    if (!r.ok) return refuse([`make-run-failed: ${READ_WRITER}: ${r.why}`]);
    r.costUsd = (r.costUsd ?? 0) + (first.costUsd ?? 0);
    bad = readFaults(w, base, r.text);
    if (bad.content.length > 0) {
      return refuse([outOfStep(READ, bad.content, []).why]);
    }
  }
  const text = r.text.trim();
  const draft = path.join(dirOf(fileName), 'docs', 'business-read.draft.md');
  fs.mkdirSync(path.dirname(draft), { recursive: true });
  fs.writeFileSync(draft, `${text}\n`);
  return bad.shape.length > 0 ? refuse(bad.shape) : { run: r, text, draft };
}

/** A read made again (am-7): the old read is kept in the order's
 * superseded folder and logged in `remakes`, as a brief's remake is. */
async function supersedeRead(w, fileName, order) {
  const old = order.businessRead;
  if (!old?.file || !fs.existsSync(old.file)) return;
  const at = new Date().toISOString();
  const dir = path.join(dirOf(fileName), 'superseded');
  const keep = path.join(dir, `${at.replace(/[:.]/g, '-')}-business-read.md`);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(old.file, keep);
  order.remakes = [...(order.remakes ?? []), { at, artifact: READ,
    version: old.version ?? 1, doc: rel(keep) }];
  await logEvent(w, { kind: 'agent', id: 'lead' }, 'version-saved', READ,
    `${READ}-v${old.version ?? 1}`, 'the business read made again '
    + `before anything used it; the earlier one is kept at ${rel(keep)}`);
}

/** The account manager reads the read against the intake and signs it
 * or returns it (a verdict in its first line). */
async function reviewRead(w, order, got, base, deps) {
  const r = await runStep(w, specOf(w, base, { agent: READ_SIGNER,
    kind: 'start', artifact: 'client-brief', name: 'business-read-review',
    version: 1, shared: sharedOf(order, got.text, true),
    extra: makeTodo('read-review') }), deps);
  if (!r.ok) return refuse([`make-run-failed: ${READ_SIGNER}: ${r.why}`]);
  if (verdictOf(r.text) === 'approved') return r;
  return refuse([`make-read-returned: ${READ_SIGNER} did not sign the `
    + `read: ${r.text.trim().slice(0, 600)}`]);
}

/** The business read: written, signed, and taken by the order where
 * `init --read` puts it. */
export async function makeRead(w, fileName, order, base, deps) {
  const got = await writeRead(w, fileName, base, deps);
  if (!got) return;
  const review = await reviewRead(w, order, got, base, deps);
  if (!review) return;
  const target = path.join(dirOf(fileName), 'docs', 'business-read.md');
  await supersedeRead(w, fileName, order);
  fs.renameSync(got.draft, target);
  const costUsd = sum([got.run, review]);
  order.businessRead = { file: rel(target), version: 1,
    writtenBy: READ_WRITER, signedBy: READ_SIGNER, costUsd };
  await logEvent(w, { kind: 'agent', id: READ_SIGNER }, 'sign-off',
    'business-read', 'business-read-v1', `${READ_SIGNER} signed the `
    + `business read written by ${READ_WRITER} (USD ${costUsd.toFixed(4)})`);
  deps.write(fileName, order);
  console.log(`RECORDED business-read by ${READ_WRITER}, signed by `
    + `${READ_SIGNER} (USD ${costUsd.toFixed(4)})`);
}

