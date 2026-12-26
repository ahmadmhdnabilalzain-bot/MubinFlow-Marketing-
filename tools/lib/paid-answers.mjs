// What the paid doors keep (LEDGER 4ty, credits are not spent twice): the
// answer to a request, by the request as it is sent, under the call's own
// name in the order. Every answer is written the moment it may be kept, so
// a run that is killed loses only what was in flight. A file is never
// deleted here, only rewritten with its state:
//   accepted  a reader took it (or a later run went on with it): read back
//   unread    not read yet: given once to a later run, never to its own
//   given     handed to that later run; suspect unless that run went on
//   suspect   refused or unproved: the next ask buys and writes over it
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
import { writeAtomic } from './atomic-write.mjs';
import { heldError, heldRow } from './held-row.mjs';
import { lockRun, unlockRun } from './run-lock.mjs';
import { heldScope, inTalk, mayKeep, sawHeld, talkTurn }
  from './paid-held.mjs';
import { jobDir, usageContext } from './usage.mjs';

const own = new AsyncLocalStorage();
const fresh = () => ({ run: randomUUID(), seq: 0, taken: new Map(),
  given: new Set(), back: new Set(), paid: false });
let whole = null;

const write = (file, record) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeAtomic(file, JSON.stringify(record, (k, v) => (v?.type === 'Buffer'
    ? { $bytes: Buffer.from(v.data).toString('base64') }
    : v instanceof Uint8Array
      ? { $bytes: Buffer.from(v).toString('base64') } : v)));
};
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'),
  (k, v) => (v?.$bytes !== undefined ? Buffer.from(v.$bytes, 'base64') : v));
/** Writes the entry's record in `state`. */
const file_ = (entry, state) => {
  entry.state = state;
  write(entry.file, { state, run: entry.run, refused: entry.refused,
    renewals: entry.renewals, renewedAt: entry.renewedAt, quiet: entry.quiet,
    done: entry.done, got: entry.got });
};
const entryOf = (file, run, rec) => ({ file, run, got: rec.got,
  state: rec.state, renewals: rec.renewals, renewedAt: rec.renewedAt,
  quiet: rec.quiet, done: rec.done });

/** How long after its last renewal an answer is not bought anew again. */
const WAITS = [0, 10, 60, 360].map((minutes) => minutes * 60_000);
const due = (r) => Date.now() >= (r.renewedAt ?? 0)
  + WAITS[Math.min(r.renewals ?? 0, WAITS.length - 1)];

/** The run went on: what it was given is its own now. */
function prove(s, before = Infinity) {
  for (const e of s.given) {
    if (!(e.at < before)) continue;
    file_(e, 'accepted');
    s.given.delete(e);
  }
}

/** A run that went on: what it was handed back needs no renewal. */
function wentOn(s) {
  prove(s);
  for (const e of s.back) {
    if (e.done) continue;
    Object.assign(e, { done: true, quiet: undefined });
    file_(e, e.state);
  }
}

/** A run that threw: what it was handed back counts one more quiet
 * throw. */
function threw(s) {
  for (const e of s.back) {
    if (e.done) continue;
    e.quiet = s.paid ? undefined : (e.quiet ?? 0) + 1;
    file_(e, e.quiet >= 2 && due(e) ? 'suspect' : e.state);
  }
}

/** The end of a command: `ok` is well or held. */
function end(s, ok) {
  if (ok) wentOn(s);
  else threw(s);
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

/** The record at `file`. One that cannot be read is set aside under
 * another name, said in one line, and counts as none: bought once more. */
function onFile(file) {
  try { return read(file); } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    const aside = `${file}.unreadable-${Date.now()}`;
    fs.renameSync(file, aside);
    console.warn(`paid answer cannot be read, set aside: ${aside}`);
    return null;
  }
}

/** What is on file for this ask, handed over free, or null. */
function filed(s, dir, print, free, renew) {
  const { file, use } = slot(s, dir, print);
  const rec = fs.existsSync(file) ? onFile(file) : null;
  if (!rec) return null;
  const entry = entryOf(file, s.run, rec);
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
  file_(entry, 'given');
  s.given.add(entry);
  if (renew) s.back.add(entry);
  return { got: free(rec.got),
    accept: () => {
      file_(entry, 'accepted');
      s.given.delete(entry);
    },
    reject: () => {
      refuse(entry);
      s.given.delete(entry);
      s.back.delete(entry);
    },
    returned: () => { entry.at = ++s.seq; } };
}

/** A refused answer is never read back; the next ask buys in its place,
 * and that one may still be renewed. */
const refuse = (entry) => {
  entry.refused = true;
  file_(entry, 'suspect');
};

/** A new answer, filed unread as it arrives where `keep` says so; `accept`
 * files it for good, `reject` marks it refused. */
function bought(s, dir, print, got, { keep }) {
  let entry;
  const put = (state) => {
    if (!entry) {
      const { file, use } = slot(s, dir, print);
      const had = fs.existsSync(file) ? onFile(file) : null;
      use();
      // one bought in the place of another counts, and dates, a renewal
      entry = { file, run: s.run, got, ...(had && !had.refused
        && { renewals: (had.renewals ?? 0) + 1, renewedAt: Date.now() }) };
    }
    file_(entry, state);
  };
  s.paid = true;
  if (keep) put('unread');
  return { got, returned: nothing, accept: () => put('accepted'),
    reject: () => entry && refuse(entry) };
}

/** The longest a provider is given: a run waits this long for another. */
const WAIT_LIMIT = 600_000;

/** One run at a time on one ask, so that two never both pay: the second
 * waits, then reads the kept answer. A holder that died is taken over; one
 * that never ends leaves the ask for later. Returns the release. */
async function alone(dir, print, c) {
  const file = path.join(dir, 'answers', `${print}.lock`);
  const until = Date.now() + WAIT_LIMIT;
  while (!lockRun(file)) {
    if (Date.now() >= until) {
      throw heldError(heldRow({ order: c.job, matter: `answer ${c.step}`,
        seat: c.role, at: new Date().toISOString(),
        why: 'another run is still buying this answer' }));
    }
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  return () => unlockRun(file);
}

/** The answer on file for `request`, or `pay()`'s: { got, accept,
 * returned }. `free` is one read back; `unread` says no reader will look. */
async function once(request, pay, how) {
  const { good, free, talk, keep, renew, reading } = how;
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
    const had = filed(s, dir, print, free, renew);
    if (had) return had;
    const got = await pay();
    if (!good(got) || (question && !mayKeep(request.task, got.result))) {
      return plain(got);
    }
    const made = bought(s, dir, print, got, { keep });
    // a render is read before another run may look for it
    if (reading && await accepts(reading, got)) made.accept();
    return made;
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
