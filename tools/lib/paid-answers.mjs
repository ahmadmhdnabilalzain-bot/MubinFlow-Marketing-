// What the paid door keeps (LEDGER 4ty, credits are not spent twice): the
// answer to a request, by the request as it is sent, under the call's own
// name in the order. One tool command is one process: a finished piece's
// answers are kept when the next begins; the last piece's when the command
// ends well or held, and dropped when it ends in an error.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { printOf } from './ask-print.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { sawHeld } from './paid-held.mjs';
import { jobDir, usageContext } from './usage.mjs';

const own = new AsyncLocalStorage();
const pieces = new AsyncLocalStorage();
/** A talk's own asks are not work: always asked anew. */
const TALK = /talk|confirm|ruling|\brule\b|\bhave\b|\bsame\b|\back\b/;

const fresh = () => ({ seen: new Map(), due: new Map(), of: [], tag: null });
let whole = null;

function keep(s) {
  for (const [file, answer] of s.due) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeAtomic(file, JSON.stringify(answer));
  }
  s.due.clear();
}

/** The end of a command: `ok` keeps the last piece, else it goes. */
function end(s, ok) {
  if (ok) keep(s);
  else for (const file of s.of) fs.rmSync(file, { force: true });
  s.due.clear();
  s.of = [];
  s.tag = null;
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
export const piece = (name, fn) => pieces.run(name, fn);

/** The last answer was refused by its reader: never kept. */
export function refused() {
  const s = own.getStore() ?? whole;
  if (!s?.last) return;
  s.due.delete(s.last);
  fs.rmSync(s.last, { force: true });
}

const folderOf = (c) => c.dir
  ?? (c.root && c.job ? jobDir(c.root, c.job) : null);

/** The door's call: `request` is all that is sent; `pay()` sends it. */
export async function answered(request, pay) {
  const c = usageContext();
  const dir = folderOf(c);
  const named = pieces.getStore();
  if (!dir || TALK.test(`${request.step ?? ''} ${c.step ?? ''} ${
    named?.startsWith('talk') ? named : ''}`)) {
    return pay();
  }
  const s = current();
  const tag = named ?? `${c.step}|${c.role}`;
  if (tag !== s.tag) {
    keep(s);
    Object.assign(s, { tag, of: [] });
  }
  const print = printOf(request, { job: c.job, step: c.step, role: c.role,
    order: c.order });
  // the same words asked again in one command are another call
  const n = (s.seen.get(print) ?? 0) + 1;
  s.seen.set(print, n);
  const file = path.join(dir, 'answers', `${print}-${n}.json`);
  s.last = file;
  s.of.push(file);
  if (fs.existsSync(file)) {
    return { ...JSON.parse(fs.readFileSync(file, 'utf8')),
      total_cost_usd: 0, usage: {} };
  }
  const got = await pay();
  if (!got.is_error && String(got.result ?? '').trim()) s.due.set(file, got);
  return got;
}
