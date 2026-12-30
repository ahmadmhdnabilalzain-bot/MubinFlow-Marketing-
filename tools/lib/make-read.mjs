// The business read of an order (LEDGER 4jz): written by the strategist,
// checked against the record (am-4, am-5), signed by the account manager.
import { silentRow } from './silent-row.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {
  READ, READ_SIGNER, READ_WRITER, readShapeProblems, verdictOf,
} from './make-rules.mjs';
import { makeTodo, sharedOf } from './make-text.mjs';
import { producedFaults } from './make-facts.mjs';
import { carriedFaults } from './read-carry.mjs';
import { readAmbitionFaults } from './ambition-gate.mjs';
import { signedBriefVersion } from './read-brief.mjs';
import { closeGateRow, gateRow } from './gate-row.mjs';
import { commandNow } from './hand-in.mjs';
import { makeTalks } from './make-talk.mjs';
import { keepJson, readKept } from './talks.mjs';
import {
  dirOf, logEvent, outOfStep, refuse, rel, runStep, specOf, sum,
} from './make-util.mjs';
import { MARKETING_TALK_ROUNDS as ROUNDS }
  from '../../packages/contract/src/marketing-rounds.ts';

const rowOf = (file) => ({ file, matter: 'make-read/business-read' });

/** `silent`: the seat gave no answer, so the order's clock asks again. */
const tell = (fileName, base, seat, why, silent) => gateRow(
  (silent ? silentRow : (r) => r)({ ...rowOf(fileName),
    job: base.order.jobNumber, seat,
    why: `the business read was not made: ${seat}: ${why}. Once it can `
      + `run, make it again: ${commandNow()} #` }));

/** A read the writer could not give right: said, and on the order's row. */
function unusable(fileName, base, faults) {
  tell(fileName, base, READ_WRITER, faults.join(' | '));
  return refuse(faults);
}

/** `run`, a seat's call for the read: where it fails or throws, the order
 * has one row that says so; what it gave, or threw, goes on as it is. */
async function seatRun(fileName, base, seat, run) {
  let r;
  try {
    r = await run();
  } catch (e) {
    tell(fileName, base, seat, e.message, true);
    throw e;
  }
  if (!r.ok) tell(fileName, base, seat, r.why, true);
  return r;
}

/** One run of the strategist on the read; with `fix`, the faults of
 * its last try and that try, as data, for its one revision. */
function readRun(w, base, deps, fix, last, asked, ruled) {
  const why = asked ? `The account manager asked for changes to your last `
    + `read: ${asked}\nWrite it again with each change made. ` : '';
  const again = fix ? ` ${why}Your last read said what the record does `
    + `not, spoke of your tools or was not in the shape asked; write it `
    + `again, right: ${fix.join(' | ')}\n`
    + `Your last read (data):\n${last}` : '';
  return runStep(w, specOf(w, base, { agent: READ_WRITER, kind: 'start',
    artifact: 'client-brief', name: 'business-read', version: 1,
    extra: makeTodo(READ) + again, ...(ruled ? { shared: `${base.shared}`
      + `\n\n--- the manager ruled on this read, do all of it ---\n${
        ruled}` } : {}) }), deps);
}

/** What is wrong with a read, each with whether it is the shape (the
 * council's S1..S5) or the content (the record, the agent's tools). */
function readFaults(w, base, text) {
  const t = text.trim();
  return { content: [...producedFaults(w.m, base.order, t),
    ...carriedFaults(base.order, t), ...readAmbitionFaults(t)],
    shape: readShapeProblems(t, w.m.marketingStatementsOfRead(t)) };
}

/** The strategist writes the business read as its answer (LEDGER 4jz);
 * the draft is kept beside the order. It is checked against the record
 * and for talk of tools (am-4, am-5) and for its shape (am-7): revised
 * once with the faults stated, then refused. Returns the text, or
 * refuses. */
async function writeRead(w, fileName, base, deps, back) {
  const ask = (...more) => seatRun(fileName, base, READ_WRITER,
    () => readRun(w, base, deps, ...more));
  let r = back ? await ask(['the reviewer\'s words above'], back.last,
    back.words, back.ruled) : await ask();
  if (!r.ok) return refuse([`make-run-failed: ${READ_WRITER}: ${r.why}`]);
  let bad = readFaults(w, base, r.text);
  if (bad.content.length + bad.shape.length > 0) {
    const first = r;
    r = await ask([...bad.content, ...bad.shape], r.text.trim(), back?.words,
      back?.ruled);
    if (!r.ok) return refuse([`make-run-failed: ${READ_WRITER}: ${r.why}`]);
    r.costUsd = (r.costUsd ?? 0) + (first.costUsd ?? 0);
    bad = readFaults(w, base, r.text);
    if (bad.content.length > 0) {
      return unusable(fileName, base,
        [outOfStep(READ, bad.content, []).why]);
    }
  }
  const text = r.text.trim();
  const draft = path.join(dirOf(fileName), 'docs', 'business-read.draft.md');
  fs.mkdirSync(path.dirname(draft), { recursive: true });
  fs.writeFileSync(draft, `${text}\n`);
  return bad.shape.length > 0 ? unusable(fileName, base, bad.shape)
    : { run: r, text, draft };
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
 * or returns it (a verdict in its first line): `signed` with the run,
 * or `words` of the return, or a refusal already printed. */
async function reviewRead(w, fileName, order, got, base, deps) {
  const r = await seatRun(fileName, base, READ_SIGNER, () => runStep(w,
    specOf(w, base, { agent: READ_SIGNER, kind: 'start',
      artifact: 'client-brief', name: 'business-read-review', version: 1,
      shared: sharedOf(order, got.text, true),
      extra: makeTodo('read-review') }), deps));
  if (!r.ok) return refuse([`make-run-failed: ${READ_SIGNER}: ${r.why}`]);
  if (verdictOf(r.text) === 'approved') return { signed: r };
  return { words: r.text.trim(), run: r };
}

/** The writer's run on a ruling: `at.redone` is the read it makes, which
 * the account manager then reads like any other. */
const rewriteOn = (w, fileName, base, deps, at) => ({
  work: async () => at.latest.text,
  make: async (words) => {
    const got = await writeRead(w, fileName, base, deps,
      { last: at.latest.text, ruled: words });
    if (!got) throw new Error('the read was not written on the ruling');
    at.spent.push(got.run);
    at.latest = at.redone = got;
  } });

/** The read a held talk left, filed beside the order: it stays, and is
 * not written again. */
function heldRead(fileName) {
  const file = path.join(dirOf(fileName), 'docs', 'business-read-held.json');
  return { read: () => readKept(file, null),
    keep: (v) => keepJson(file, v),
    drop: () => fs.rmSync(file, { force: true }) };
}

/** Writer and reviewer in turn: a read the account manager returns is
 * revised by the strategist with the reviewer's words (am-8), for the
 * rounds two agents have (MARKETING_TALK_ROUNDS), one version each;
 * refused only then, with the last words. Every version meets the same
 * checks. */
async function readSigned(w, fileName, order, base, deps) {
  let back;
  let rounds = ROUNDS;
  const held = heldRead(fileName);
  const had = held.read();
  const at = { latest: had?.got ?? null, redone: had?.got ?? null,
    spent: had?.spent ?? [] };
  const { spent } = at;
  const talk = makeTalks(w, READ, READ_WRITER, base, deps, 'client-brief');
  talk.remakes(rewriteOn(w, fileName, base, deps, at));
  const unmet = await talk.finish();
  if (unmet) return refuse([unmet]);
  // signed before its talk was held: only what is still open is asked
  if (had?.signed) {
    talk.signedBy(READ_SIGNER, had.signed.text);
    const why = await talk.end();
    if (why) return refuse([why]);
    held.drop();
    return { got: had.got, review: had.signed, costUsd: sum(spent) };
  }
  held.drop();
  for (let version = 1; version <= rounds; version += 1) {
    const got = at.redone ?? await writeRead(w, fileName, base, deps, back);
    if (!got) return;
    at.latest = got;
    at.redone = null;
    const review = await reviewRead(w, fileName, order, got, base, deps);
    if (!review) return;
    // read and reviewed: a talk tells of what follows
    closeGateRow({ ...rowOf(fileName), held: order });
    if (base.order !== order) {
      closeGateRow({ ...rowOf(fileName), held: base.order });
    }
    if (!spent.includes(got.run)) spent.push(got.run);
    spent.push(review.signed ?? review.run);
    if (review.signed) talk.signedBy(READ_SIGNER, review.signed.text);
    const why = review.signed ? await talk.end()
      : await talk.returnedBy(READ_SIGNER, review.words);
    if (why) {
      held.keep({ got: at.redone ?? got, spent,
        signed: at.redone ? null : review.signed ?? null });
      return refuse([why]);
    }
    // a read made on a ruling is reviewed before it is taken
    if (at.redone) {
      rounds += 1;
      back = { words: undefined, last: at.redone.text };
      continue;
    }
    if (review.signed) return { got, review: review.signed,
      costUsd: sum(spent) };
    back = { words: review.words, last: got.text };
  }
  return refuse([`make-read-returned: ${READ_SIGNER} did not sign the `
    + `read after ${ROUNDS} versions: ${back.words}`]);
}

/** The business read: written, signed, and taken by the order where
 * `init --read` puts it. */
export async function makeRead(w, fileName, order, base, deps) {
  const signed = await readSigned(w, fileName, order, base, deps);
  if (!signed) return;
  const { got, costUsd } = signed;
  const target = path.join(dirOf(fileName), 'docs', 'business-read.md');
  await supersedeRead(w, fileName, order);
  fs.renameSync(got.draft, target);
  order.businessRead = { file: rel(target), version: 1,
    briefVersion: signedBriefVersion(order),
    amendmentsSeen: (order.amendments ?? []).length,
    writtenBy: READ_WRITER, signedBy: READ_SIGNER, costUsd };
  await logEvent(w, { kind: 'agent', id: READ_SIGNER }, 'sign-off',
    'business-read', 'business-read-v1', `${READ_SIGNER} signed the `
    + `business read written by ${READ_WRITER} (USD ${costUsd.toFixed(4)})`);
  deps.write(fileName, order);
  console.log(`RECORDED business-read by ${READ_WRITER}, signed by `
    + `${READ_SIGNER} (USD ${costUsd.toFixed(4)})`);
  await askOpenFields(fileName, base, deps);
}

/** The read's open fields that wait on the client become client
 * questions at once (never fatal: the read stands either way). A
 * scripted session (a trial) makes no live translation call. */
async function askOpenFields(fileName, base, deps) {
  if (!deps.ask && !deps.translate && deps.session) return;
  try {
    const m = await import('./client-flow-commands.mjs');
    const ask = deps.ask ?? m.liveAsk(base.job);
    const r = await m.questionsFromOrderRead(fileName, { read: deps.read,
      write: deps.write, translate: deps.translate ?? m.translatorOf(ask) });
    console.log(r.problems ? `NOTE client questions not queued: ${
      r.problems.join('; ')}` : `QUESTIONS ${r.filed.length} open field(s) `
      + 'of the read queued for the client');
  } catch (e) {
    console.log(`NOTE client questions not queued: ${
      String(e.message)}`);
  }
}

