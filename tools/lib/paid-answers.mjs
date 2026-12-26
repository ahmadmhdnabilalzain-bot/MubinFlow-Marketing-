// What the paid doors keep (LEDGER 4ty, credits are not spent twice): the
// answer to a request, by the request as it is sent, under the call's own
// name in the order. One tool command is one process: the answers of a
// finished piece are kept when another begins; the rest when the command
// ends well or held, and they are dropped when it ends in an error.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { printOf } from './ask-print.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { sawHeld, TALK_ASKS } from './paid-held.mjs';
import { jobDir, usageContext } from './usage.mjs';

const own = new AsyncLocalStorage();
/** What was bought while one answer was asked for, to be refused. */
const bought = new AsyncLocalStorage();
const pieces = new AsyncLocalStorage();
/** Pieces that are still running, by name. */
const live = new Map();
/** A talk's own asks are not work: always asked anew. */
const TALK = /talk|confirm|ruling|\brule\b|\bhave\b|\bsame\b|\back\b/;

const fresh = () => ({ seen: new Map(), groups: new Map() });
let whole = null;

const write = (file, answer) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeAtomic(file, JSON.stringify(answer, (k, v) => (v?.type === 'Buffer'
    ? { $bytes: Buffer.from(v.data).toString('base64') }
    : v instanceof Uint8Array
      ? { $bytes: Buffer.from(v).toString('base64') } : v)));
};
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'),
  (k, v) => (v?.$bytes !== undefined ? Buffer.from(v.$bytes, 'base64') : v));

const keep = (group) => {
  for (const [file, answer] of group.due) write(file, answer);
};

/** The end of a command: `ok` keeps what is left, else it goes. */
function end(s, ok) {
  for (const group of s.groups.values()) {
    if (ok) keep(group);
    else for (const file of group.of) fs.rmSync(file, { force: true });
  }
  s.groups.clear();
}

/** The group of `tag`; a new one first keeps every finished piece. */
function groupOf(s, tag) {
  if (s.groups.has(tag)) return s.groups.get(tag);
  for (const [name, group] of s.groups) {
    if (live.get(name)) continue;
    keep(group);
    s.groups.delete(name);
  }
  const group = { due: new Map(), of: new Set() };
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

/** A command run inside a longer process (a test, a host). */
export async function command(fn) {
  if (own.getStore()) return fn();
  const s = fresh();
  try {
    const out = await own.run(s, fn);
    end(s, true);
    return out;
  } catch (e) {
    end(s, Boolean(e.held));
    throw e;
  }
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

/** Runs `fn`; every answer it buys or reads back is noted in `files`. */
export const asking = (files, fn) => bought.run(files, fn);

/** Those answers were refused by their reader: never kept. */
export function refused(files) {
  const s = own.getStore() ?? whole;
  if (!s) return;
  for (const file of files) {
    for (const group of s.groups.values()) group.due.delete(file);
    fs.rmSync(file, { force: true });
  }
}

/** The caller's own words, not the guides sent with them. */
const wordsOf = (request) => String(request.task ?? '');

/** A talk's own ask is not work. */
const talk = (request, step, named) => {
  if (TALK.test(`${request.step ?? ''} ${step ?? ''} ${
    named?.startsWith('talk') ? named : ''}`)) return true;
  const words = wordsOf(request);
  return TALK_ASKS.some((opening) => words.includes(opening));
};

const folderOf = (c) => c.dir
  ?? (c.root && c.job ? jobDir(c.root, c.job) : null);

/** The answer on file for `request`, or `pay()`'s, held back to be kept
 * when `good` accepts it; `free` is the answer read back. */
async function once(request, pay, { good, free }) {
  const c = usageContext();
  const dir = folderOf(c);
  const named = pieces.getStore();
  if (!dir || talk(request, c.step, named)) return pay();
  const s = current();
  const group = groupOf(s, named ?? `${c.step}|${c.role}`);
  const print = printOf(request, { job: c.job, step: c.step, role: c.role,
    order: c.order });
  // the same words asked again in one command are another call
  const n = (s.seen.get(print) ?? 0) + 1;
  s.seen.set(print, n);
  const file = path.join(dir, 'answers', `${print}-${n}.json`);
  bought.getStore()?.push(file);
  group.of.add(file);
  if (fs.existsSync(file)) return free(read(file));
  const got = await pay();
  if (good(got)) group.due.set(file, got);
  return got;
}

const parses = (text) => {
  try {
    return Boolean(JSON.parse(/\{[\s\S]*\}|\[[\s\S]*\]/.exec(text)[0]));
  } catch { return false; }
};

/** Words that can be read: some, and JSON where JSON was asked. */
const readable = (request, text) => Boolean(text.trim())
  && (!/\bJSON\b/.test(wordsOf(request)) || parses(text));

/** The model door's call: `request` is all that is sent; `right(got)` says
 * the model asked for answered. */
export const answered = (request, pay, right) => once(request, pay, {
  good: (got) => !got.is_error && right(got)
    && readable(request, String(got.result ?? '')),
  free: (got) => ({ ...got, total_cost_usd: 0, usage: {} }),
});

/** A picture, film or sound render: what was paid for costs nothing. */
export const answeredMedia = (request, pay) => once(request, pay, {
  good: (got) => got.ok !== false,
  free: (got) => ({ ...got, ...(got.cost !== undefined && { cost: 0 }),
    ...(got.made && { made: { ...got.made, cost: 0 } }) }),
});
