// What the paid doors keep (LEDGER 4ty, credits are not spent twice): the
// answer to a request, by the request as it is sent, under the call's own
// name in the order. Every answer is written the moment it may be kept, so
// a run that is killed loses only what was in flight. A file is never
// deleted here, only rewritten with its state:
//   accepted  a reader took it (or a later run went on with it): read back
//   unread    not read yet: given once to a later run, never to its own
//   given     handed to that later run; suspect unless that run went on
//   suspect   refused or unproved: the next ask buys and writes over it;
//             a refusal counts like an answer that broke a run
//   held      broken and not yet due: the ask is later (paid-row.mjs)
//   sent      written before the ask goes out
//   cut       its run died with it out: nothing was read, no try (paid-row)
// A run goes on when it makes a later door call after the answer returned,
// or ends well or held. What was taken stays through an error. Two runs in
// a row that end in one and buy nothing mark suspect the answers handed
// back in them. Such an answer is bought anew at once the first time, then
// only by the clock: after ten minutes, an hour, and six hours from then on,
// until one can be read.
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { printOf } from './ask-print.mjs';
import { noTry } from './social-order-terms.mjs';
import { isSilence } from './seat-silence.mjs';
import { diedAsking, fileRow, later, refuse, released, rowOff, sentMark }
  from './paid-row.mjs';
import { due, entryOf, nextAt, onFile, save } from './paid-answer-record.mjs';
import { alone } from './paid-lock.mjs';
import { heldScope, inTalk, mayKeep, sawHeld, talkTurn }
  from './paid-held.mjs';
import { jobDir, usageContext } from './usage.mjs';

const own = new AsyncLocalStorage();
const fresh = () => ({ run: randomUUID(), seq: 0, taken: new Map(),
  given: new Set(), back: new Set(), paid: false });
let whole = null;

/** An answer that was read takes its row off. */
const readAt = (entry) => {
  if (!entry.matter) return;
  rowOff(entry.dir, entry.matter);
  entry.matter = undefined;
  save(entry, entry.state);
};

/** The run went on: what it was given is its own now. */
function prove(s, before = Infinity) {
  for (const e of s.given) {
    if (!(e.at < before)) continue;
    save(e, 'accepted');
    readAt(e);
    s.given.delete(e);
  }
}

/** A run that went on: what it was handed back needs no renewal. */
function wentOn(s) {
  prove(s);
  for (const e of s.back) {
    if (e.done) continue;
    Object.assign(e, { done: true, quiet: undefined });
    save(e, e.state);
    readAt(e);
  }
}

/** A run that threw: what it was handed back counts one more quiet
 * throw. After two it is broken: bought anew when due. One not yet due is
 * held only where nothing else handed back can be bought now: the door
 * cannot tell which answer the run threw on. */
function threw(s) {
  const back = [...s.back].filter((e) => !e.done);
  for (const e of back) e.quiet = s.paid ? undefined : (e.quiet ?? 0) + 1;
  const broken = back.filter((e) => e.quiet >= 2);
  const renews = broken.some(due);
  for (const e of back) {
    const bad = broken.includes(e);
    // a second broken one is told
    if (bad && e.renewals && !renews) fileRow(e.dir, e.c, e, nextAt(e));
    save(e, !bad ? e.state : due(e) ? 'suspect'
      : renews ? e.state : 'held');
  }
}

/** The end of a command: `ok` is well or held. */
function end(s, ok) {
  (ok ? wentOn : threw)(s);
  s.given.clear();
  s.back.clear();
}

function current() {
  const s = own.getStore();
  if (s) return s;
  if (!whole) {
    whole = fresh();
    process.on('exit', (code) => end(whole, code === 0 || sawHeld()));
  }
  return whole;
}

/** A caller has come to the door: every answer given that had returned
 * before now is proved. */
export function doorIn() {
  const s = current();
  prove(s, ++s.seq);
}

/** A command run inside a longer process (a test, a host). */
export async function command(fn) {
  if (own.getStore()) return fn();
  const s = fresh();
  return own.run(s, () => heldScope(async () => {
    try {
      const out = await fn();
      end(s, true);
      return out;
    } catch (e) {
      end(s, Boolean(e.held) || sawHeld());
      throw e;
    }
  }));
}

const folderOf = (c) => c.dir
  ?? (c.root && c.job ? jobDir(c.root, c.job) : null);

const nothing = () => {};
const plain = (got) => ({ got, accept: nothing, reject: nothing,
  returned: nothing });

/** The record of this ask of `request`: the next one not yet used in this
 * run. The same words asked again are another call. */
function slot(s, dir, print) {
  const n = (s.taken.get(print) ?? 0) + 1;
  return { file: path.join(dir, 'answers', `${print}-${n}.json`),
    use: () => s.taken.set(print, n) };
}

/** What is on file for this ask, handed over free, or null. */
function filed(s, dir, print, free, renew, c) {
  const { file, use } = slot(s, dir, print);
  let rec = fs.existsSync(file) ? onFile(file) : null;
  if (rec?.state === 'sent') rec = diedAsking(file, s.run, rec, dir, c);
  if (!rec || rec.state === 'spoken') return null;
  // ended with its order's delivery: never asked again
  if (rec.state === 'closed') throw later(c, rec.matter);
  // its row released: exactly one more is bought, at once
  if (rec.matter && rec.state !== 'accepted'
    && released(dir, c.job, rec.matter)) return null;
  if (rec.state === 'held') {
    if (due(rec)) return null;
    throw later(c, rec.matter, rec.silent);
  }
  const entry = { ...entryOf(file, s.run, rec), dir, c };
  if (rec.state === 'accepted') {
    use();
    // a picture, film or sound is never bought again for a throw
    if (renew) s.back.add(entry);
    return plain(free(rec.got));
  }
  // one given by a run that stopped is suspect, once a new buy is due
  const open = rec.state === 'unread' || (rec.state === 'given'
    && !due(rec));
  if (!open || rec.run === s.run) return null;
  use();
  // marked before it is handed out
  save(entry, 'given');
  s.given.add(entry);
  if (renew) s.back.add(entry);
  return { got: free(rec.got),
    accept: () => {
      save(entry, 'accepted');
      s.given.delete(entry);
    },
    reject: () => {
      refuse(entry);
      s.given.delete(entry);
      s.back.delete(entry);
    },
    returned: () => { entry.at = ++s.seq; } };
}

/** The answer to the ask written down in `entry`, filed unread as it
 * arrives where `keep` says so; `accept` files it for good, `reject` marks
 * it refused. */
function bought(s, entry, got, keep) {
  entry.got = got;
  s.paid = true;
  if (keep) save(entry, 'unread');
  if (entry.matter) s.back.add(entry);
  return { got, returned: nothing,
    accept: () => {
      save(entry, 'accepted');
      readAt(entry);
    },
    reject: () => {
      refuse(entry);
      s.back.delete(entry);
    } };
}

/** The ask goes out, counted before it does; whatever comes back that
 * cannot be filed counts as an answer that cannot be read. A talk's own
 * question is counted by its talk, never here. */
async function asked(s, dir, print, pay, how, question, task) {
  const { file, use } = slot(s, dir, print);
  const entry = sentMark(file, s.run, dir, how.c);
  let got;
  try { got = await pay(); } catch (e) {
    // a held run sent nothing; a refused key or credit bought nothing
    if (e.held || e.account || question) entry.undo();
    else refuse(Object.assign(entry, { silent: isSilence(e) || undefined }));
    if (isSilence(e)) noTry(path.join(dir, 'words'));
    throw e;
  }
  // an answer that came and is refused counts, whether the check says no
  // or throws: only a run that died is left as sent
  let good = false;
  try { good = how.good(got); } finally {
    if (!good) {
      if (question) entry.undo();
      else refuse(entry);
    }
  }
  if (!good) return plain(got);
  // a talk's question its talk does not keep: the talk counts it
  if (question && !mayKeep(task, got.result)) {
    entry.undo();
    return plain(got);
  }
  use();
  const made = bought(s, entry, got, how.keep);
  // a render is read before another run may look for it
  if (how.reading) {
    made[await accepts(how.reading, got) ? 'accept' : 'reject']();
  } else if (!how.keep) entry.undo();
  return made;
}

/** The answer on file for `request`, or `pay()`'s: { got, accept,
 * returned }. `free` is one read back; `unread` says no reader will look. */
async function once(request, pay, how) {
  const { free, talk, renew } = how;
  const c = usageContext();
  const dir = folderOf(c);
  // a talk's question goes by its turn; work inside a talk is kept
  const question = talk && inTalk() && !request.work;
  if (!dir || (question && !talkTurn())) return plain(await pay());
  const s = current();
  const print = printOf(request, { job: c.job, step: c.step, role: c.role,
    order: c.order, ...(question && { turn: talkTurn() }) });
  const release = await alone(dir, print, c);
  try {
    return filed(s, dir, print, free, renew, c) ?? await asked(s, dir,
      print, pay, { ...how, c }, question, request.task);
  } finally { release(); }
}

/** True where the caller's reading function took the answer. */
export async function accepts(reading, answer) {
  if (!reading) return false;
  try {
    const v = await reading(answer);
    return v !== false && v !== undefined && v !== null;
  } catch { return false; }
}

/** Words that can be read at all: some letter or digit. */
const says = (text) => /[\p{L}\p{N}]/u.test(text);

/** The model door's call: `request` is all that is sent; `right(got)` says
 * the model asked for answered. The answer is filed as it arrives; the
 * caller then accepts or rejects it once its reading function has run. */
export const answered = (request, pay, right) =>
  once(request, pay, {
    talk: true,
    keep: true,
    renew: true,
    good: (got) => !got.is_error && right(got)
      && says(String(got.result ?? '')),
    free: (got) => ({ ...got, total_cost_usd: 0, usage: {} }),
  });

/** The readings of a render: a file came, or a made sound. */
export const hasFile = (got) => Boolean(got.files?.[0]?.length);
export const hasSound = (got) => Boolean(got.made?.bytes?.length);

/** A picture, film or sound render, filed as soon as `reading(got)` finds
 * its bytes, before anything judges it: what was paid for costs nothing. */
export async function answeredMedia(request, pay, reading) {
  doorIn();
  const { got } = await once(request, pay, {
    reading,
    good: (a) => a.ok !== false,
    free: (a) => ({ ...a, ...(a.cost !== undefined && { cost: 0 }),
      ...(a.made && { made: { ...a.made, cost: 0 } }) }),
  });
  return got;
}
