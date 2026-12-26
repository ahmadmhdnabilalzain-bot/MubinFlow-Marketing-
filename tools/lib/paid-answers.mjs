// What the paid doors keep (LEDGER 4ty, credits are not spent twice): the
// answer to a request, by the request as it is sent, under the call's own
// name in the order. An answer is kept only once its caller's reading
// function has accepted it. One tool command is one process: the accepted
// answers of a finished piece are filed when another begins, the rest
// when the command ends well or held. One that ends in an error files no
// unfinished piece. A file once written is never deleted here.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { printOf } from './ask-print.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { heldScope, inTalk, sawHeld } from './paid-held.mjs';
import { jobDir, usageContext } from './usage.mjs';

const own = new AsyncLocalStorage();
const pieces = new AsyncLocalStorage();
/** Pieces that are still running, by name. */
const live = new Map();

const fresh = () => ({ taken: new Map(), groups: new Map() });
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
  for (const [file, answer] of group) write(file, answer);
};

/** The end of a command: `ok` files what is accepted and waits. */
function end(s, ok) {
  if (ok) for (const group of s.groups.values()) keep(group);
  s.groups.clear();
}

/** The group of `tag`; a new one first files every finished piece. */
function groupOf(s, tag) {
  if (s.groups.has(tag)) return s.groups.get(tag);
  for (const [name, group] of s.groups) {
    if (live.get(name)) continue;
    keep(group);
    s.groups.delete(name);
  }
  const group = new Map();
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

/** The answer on file for `request`, or `pay()`'s: { got, accept }. A new
 * answer is filed only if `accept` is called; `free` is one read back. */
async function once(request, pay, { good, free, talk }) {
  const c = usageContext();
  const dir = folderOf(c);
  if (!dir || (talk && inTalk())) return { got: await pay(), accept: nothing };
  const s = current();
  const named = pieces.getStore();
  const tag = named ?? `${c.step}|${c.role}`;
  groupOf(s, tag);
  const print = printOf(request, { job: c.job, step: c.step, role: c.role,
    order: c.order });
  // the same words asked again after an accepted answer are another call
  const fileOf = () => path.join(dir, 'answers',
    `${print}-${(s.taken.get(print) ?? 0) + 1}.json`);
  const had = fileOf();
  if (fs.existsSync(had)) {
    s.taken.set(print, (s.taken.get(print) ?? 0) + 1);
    return { got: free(read(had)), accept: nothing };
  }
  const got = await pay();
  if (!good(got)) return { got, accept: nothing };
  const accept = () => {
    const file = fileOf();
    s.taken.set(print, (s.taken.get(print) ?? 0) + 1);
    groupOf(s, tag).set(file, got);
  };
  return { got, accept };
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
 * the model asked for answered. The caller accepts once its reading
 * function has taken the answer. */
export const answered = (request, pay, right) => once(request, pay, {
  talk: true,
  good: (got) => !got.is_error && right(got)
    && says(String(got.result ?? '')),
  free: (got) => ({ ...got, total_cost_usd: 0, usage: {} }),
});

/** The readings of a render: a file came, or a made sound. */
export const hasFile = (got) => Boolean(got.files?.[0]?.length);
export const hasSound = (got) => Boolean(got.made?.bytes?.length);

/** A picture, film or sound render, kept once `reading(got)` took it:
 * what was paid for costs nothing. */
export async function answeredMedia(request, pay, reading) {
  const { got, accept } = await once(request, pay, {
    good: (a) => a.ok !== false,
    free: (a) => ({ ...a, ...(a.cost !== undefined && { cost: 0 }),
      ...(a.made && { made: { ...a.made, cost: 0 } }) }),
  });
  if (await accepts(reading, got)) accept();
  return got;
}
