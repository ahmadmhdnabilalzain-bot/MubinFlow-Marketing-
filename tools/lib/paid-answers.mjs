// What the paid doors keep (LEDGER 4ty, credits are not spent twice): the
// answer to a request, by the request as it is sent, under the call's own
// name in the order. Every answer is written the moment it may be kept, so
// a run that is killed loses only what was in flight. A file is never
// deleted here, only rewritten with its state:
//   accepted  a reader took it (or a later run went on with it): read back
//   unread    no reader: given once to a later run, never to its own
//   given     handed to that later run; suspect unless that run went on
//   suspect   not to be read back: the next ask buys and writes over it
// A run goes on when it makes a later door call after the answer returned,
// or ends well or held. One ending in an error also marks suspect what its
// unfinished pieces accepted. Two such ends in a row that bought nothing
// mark suspect the answers with no reader that were handed back in them.
// An answer bought to replace another is never marked suspect again, so
// each is bought anew once at most.
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { printOf } from './ask-print.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { heldScope, inTalk, mayKeep, sawHeld, talkTurn }
  from './paid-held.mjs';
import { jobDir, usageContext } from './usage.mjs';

const own = new AsyncLocalStorage();
const pieces = new AsyncLocalStorage();
/** Pieces that are still running, by name. */
const live = new Map();

const fresh = () => ({ run: randomUUID(), seq: 0, taken: new Map(),
  groups: new Map(), given: new Set(), back: new Set(), paid: false });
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
  write(entry.file, { state, run: entry.run, blind: entry.blind,
    renewed: entry.renewed, quiet: entry.quiet, done: entry.done,
    got: entry.got });
};
const entryOf = (file, run, rec) => ({ file, run, got: rec.got,
  state: rec.state, blind: rec.blind, renewed: rec.renewed,
  quiet: rec.quiet, done: rec.done });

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

/** A run that threw: what its unfinished pieces accepted is suspect, and
 * what it was handed back counts one more quiet throw. */
function threw(s) {
  for (const group of s.groups.values()) {
    for (const e of group) file_(e, 'suspect');
  }
  for (const e of s.back) {
    if (e.done || e.renewed) continue;
    e.quiet = s.paid ? undefined : (e.quiet ?? 0) + 1;
    file_(e, e.quiet >= 2 ? 'suspect' : e.state);
  }
}

/** The end of a command: `ok` is well or held. */
function end(s, ok) {
  if (ok) wentOn(s);
  else threw(s);
  s.given.clear();
  s.back.clear();
  s.groups.clear();
}

/** The group of `tag`; a new one first closes every finished piece. */
function groupOf(s, tag) {
  if (s.groups.has(tag)) return s.groups.get(tag);
  for (const name of s.groups.keys()) {
    if (!live.get(name)) s.groups.delete(name);
  }
  const group = new Set();
  s.groups.set(tag, group);
  return group;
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

/** Every call `fn` makes belongs to the piece `name`. */
export async function piece(name, fn) {
  live.set(name, (live.get(name) ?? 0) + 1);
  try {
    return await pieces.run(name, fn);
  } finally {
    live.set(name, live.get(name) - 1);
  }
}

const folderOf = (c) => c.dir
  ?? (c.root && c.job ? jobDir(c.root, c.job) : null);

const nothing = () => {};
const plain = (got) => ({ got, accept: nothing, returned: nothing });

/** The record of this ask of `request`: the next one not yet used in this
 * run. The same words asked again are another call. */
function slot(s, dir, print) {
  const n = (s.taken.get(print) ?? 0) + 1;
  return { file: path.join(dir, 'answers', `${print}-${n}.json`),
    use: () => s.taken.set(print, n) };
}

/** What is on file for this ask, handed over free, or null. */
function filed(s, dir, print, free) {
  const { file, use } = slot(s, dir, print);
  if (!fs.existsSync(file)) return null;
  const rec = read(file);
  const entry = entryOf(file, s.run, rec);
  if (rec.state === 'accepted') {
    use();
    if (rec.blind) s.back.add(entry);
    return plain(free(rec.got));
  }
  // one given by a run that stopped is suspect, unless it is a renewal
  const open = rec.state === 'unread' || (rec.state === 'given'
    && rec.renewed);
  if (!open || rec.run === s.run) return null;
  use();
  // marked before it is handed out
  file_(entry, 'given');
  s.given.add(entry);
  s.back.add(entry);
  return { got: free(rec.got),
    accept: () => {
      entry.blind = false;
      file_(entry, 'accepted');
      s.given.delete(entry);
    },
    returned: () => { entry.at = ++s.seq; } };
}

/** A new answer: with no reader it is filed unread at once; `accept` files
 * it for good, in the piece `tag` while that piece is open. */
function bought(s, dir, print, got, { unread, tag }) {
  let entry;
  const put = (state) => {
    if (!entry) {
      const { file, use } = slot(s, dir, print);
      use();
      entry = { file, run: s.run, got, renewed: fs.existsSync(file) };
    }
    entry.blind = state === 'unread';
    file_(entry, state);
  };
  s.paid = true;
  if (unread) put('unread');
  return { got, returned: nothing, accept: () => {
    put('accepted');
    if (tag) groupOf(s, tag).add(entry);
  } };
}

/** The answer on file for `request`, or `pay()`'s: { got, accept,
 * returned }. `free` is one read back; `unread` says no reader will look. */
async function once(request, pay, { good, free, talk, unread, inPiece }) {
  const c = usageContext();
  const dir = folderOf(c);
  // a talk's question goes by its turn; work inside a talk is kept
  const question = talk && inTalk() && !request.work;
  if (!dir || (question && !talkTurn())) return plain(await pay());
  const s = current();
  const tag = inPiece ? pieces.getStore() ?? `${c.step}|${c.role}` : null;
  if (tag) groupOf(s, tag);
  const print = printOf(request, { job: c.job, step: c.step, role: c.role,
    order: c.order, ...(question && { turn: talkTurn() }) });
  const had = filed(s, dir, print, free);
  if (had) return had;
  const got = await pay();
  if (!good(got) || (question && !mayKeep(request.task, got.result))) {
    return plain(got);
  }
  return bought(s, dir, print, got, { unread, tag });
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
 * the model asked for answered. A caller with a reading function accepts
 * once it has taken the answer; `unread` says it has none. */
export const answered = (request, pay, right, { unread } = {}) =>
  once(request, pay, {
    talk: true,
    unread,
    inPiece: true,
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
  const { got, accept } = await once(request, pay, {
    good: (a) => a.ok !== false,
    free: (a) => ({ ...a, ...(a.cost !== undefined && { cost: 0 }),
      ...(a.made && { made: { ...a.made, cost: 0 } }) }),
  });
  if (await accepts(reading, got)) accept();
  return got;
}
