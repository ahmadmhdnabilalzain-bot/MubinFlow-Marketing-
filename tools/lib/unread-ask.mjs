// A judge whose answer cannot be read has not answered. It is asked up to
// three times; then one held row on the order's clock (10 minutes, 1, 6
// hours ...) tells the Account Manager, and each waking asks once more.
// Nothing is passed or filed meanwhile.
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { heldError } from './held-row.mjs';
import { rowGoneIn } from './held-file.mjs';
import { heldFor, tellHeld } from './people-takes.mjs';
import { dueAfter } from './talk-due.mjs';
import { withFile } from './file-lock.mjs';
import { keepJson, readKept } from './talks.mjs';

/** Askings made at once, before the clock: the second says the object
 * alone. */
export const AT_ONCE = 2;

/** A judge's answer that the strict reading refuses. */
export class Unreadable extends Error {}

/** `got` where it is a verdict; else a throw with why it is none. */
export function readable(got) {
  if (got.kind === 'unreadable') throw new Unreadable(got.why);
  return got;
}

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch (e) {
    return e.code === 'EPERM';
  }
};
/** The askings this process has under way: a long-running worker stays
 * alive past a run that died while asking, and nobody then asks. */
const underWay = new Set();
const asking = (p) => (p.pid === process.pid ? underWay.has(p.token)
  : alive(p.pid));
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** A judge that cannot be reached takes a turn on the same clock: the next
 * call waits 10 minutes, 1, 6 hours, then every 6. `t.out`: { since, n }. */
const outDue = (t, now) => (Date.parse(now) - Date.parse(t.out.since))
  / 60_000 >= dueAfter(t.out.n);

const pieceOf = (matter, order) => matter.replace(`${order}/`, '')
  .replace(/(^|\/)unread-/, '$1');

/** Whether a matter already told may be asked now: its row was released,
 * or the clock has come to it (10 minutes, 1, 6 hours ...). */
const comeBack = (root, matter, t, now) => !heldFor(root, matter)
  || (Date.parse(now) - Date.parse(t.told)) / 60_000 >= dueAfter(t.wakes);

const RUNTIME = new URL('../../org/runtime.json', import.meta.url);
const modelOf = (seat) =>
  JSON.parse(fs.readFileSync(RUNTIME, 'utf8')).models?.[seat] ?? '';

/** `ask()`'s answer as `read(answer)` takes it (strict-answer.mjs), or a
 * held run. `ask(again)` may itself throw Unreadable; `again` is true where
 * an answer was already unread. `root`: the job folder;
 * `order`: its job number; `matter`: what is judged; `seat`: who is asked;
 * `print`: what was put, where no other store keeps the answer: a good one
 * is saved as it arrives and never asked again. The count is kept for the
 * matter over runs and processes; before the row's time nobody is asked. One
 * asking of a matter is under way at a time: the others wait for it. */
export async function askRead({ root, order, matter, seat, ask, read, print,
  now = new Date().toISOString() }) {
  const file = path.join(root, 'people', 'unread.json');
  const state = () => readKept(file, {})[matter];
  // read and written under the one lock, never held round an asking
  const change = (fn) => withFile(file, () => {
    const all = readKept(file, {});
    const t = all[matter] ?? { asks: 0 };
    const got = fn(t);
    keepJson(file, { ...all, [matter]: t });
    return got;
  });
  // the key names the seat's model: another model has not answered
  const key = print && `${modelOf(seat)}:${print}`;
  const kept = key && state()?.kept;
  // one filed before the key named a model counts as this model's, once
  if (kept && kept.print === print) {
    withFile(file, () => {
      const all = readKept(file, {});
      all[matter].kept.print = key;
      keepJson(file, all);
    });
  }
  if (kept && (kept.print === key || kept.print === print)) {
    return readable(read(kept.answer));
  }
  let woken = false;
  // the next move: wait for the asking under way, ask, or stop
  const claim = () => change((t) => {
    if (t.pending) {
      if (asking(t.pending)) return { wait: t.pending.token };
      // its process died with it: it ended without an answer
      t.asks += 1;
      delete t.pending;
    }
    if (t.out) {
      // a release before its time: called at once, the clock starts anew
      if (t.out.row && !heldFor(root, matter) && !outDue(t, now)) {
        delete t.out;
      } else if (woken || !outDue(t, now)) return { down: t.out };
      woken = true;
    } else if (t.told) {
      if (woken || !comeBack(root, matter, t, now)) return undefined;
      woken = true;
      t.wakes += 1;
    } else if (t.asks >= AT_ONCE) return undefined;
    t.pending = { pid: process.pid, token: randomUUID() };
    return { token: t.pending.token };
  });
  /** An asking ended: counted only where nothing readable came. */
  const ended = (token, fn) => change((t) => {
    if (t.pending?.token === token) delete t.pending;
    return fn(t);
  });
  let why = state()?.why ?? 'no readable answer';
  /** The one row of a judge that cannot be reached. */
  const downRow = () => {
    const piece = pieceOf(matter, order);
    // the one row says the last true reason (tellHeld keeps what it said)
    const row = tellHeld(root, matter,
      `The judge of ${piece} of job ${order} cannot be reached; it is tried `
      + 'again every 6 hours by itself; nothing passed', order, seat,
      undefined, { clock: true });
    change((t) => { if (t.out) t.out.row = true; });
    return row;
  };
  for (let next = claim(); next; next = claim()) {
    if (next.down) {
      // between two turns nobody is called
      if (next.down.row) throw heldError(downRow());
      throw new Error(`the judge of ${pieceOf(matter, order)} cannot be `
        + 'reached; it is tried again by the clock');
    }
    if (next.wait) {
      while (state()?.pending?.token === next.wait
        && asking(state().pending)) await pause(50);
      const last = state()?.last;
      if (last?.token === next.wait) return readable(read(last.answer));
      why = state()?.why ?? why;
      continue;
    }
    let answer;
    let got;
    underWay.add(next.token);
    try {
      answer = await ask(state().why !== undefined || Boolean(state().told));
      got = readable(read(answer));
    } catch (e) {
      const unread = e instanceof Unreadable;
      if (unread) why = e.message;
      // an outage is no asking: only an answer that could not be read
      const out = ended(next.token, (t) => {
        if (unread) {
          delete t.out;
          Object.assign(t, { asks: t.asks + 1, why: e.message });
          return undefined;
        }
        // a waking that reached nobody is not used up
        if (t.told && !t.out) t.wakes -= 1;
        t.out = t.out ? { ...t.out, n: t.out.n + 1 }
          : { since: now, n: 0 };
        return t.out;
      });
      if (unread) continue;
      // the 10-minute try failed too: the Account Manager is told
      // the row's error still says it was silence: a talk counts it
      if (out.n >= 1 || out.row) {
        throw Object.assign(heldError(downRow()), { cause: e });
      }
      throw e;
    } finally {
      underWay.delete(next.token);
    }
    underWay.add(next.token);
    let told;
    try {
      told = ended(next.token, (t) => {
        const was = t.told;
        const down = t.out?.row;
        delete t.out;
        Object.assign(t, { asks: 0, told: undefined, why: undefined,
          last: { token: next.token, answer } },
        key && { kept: { print: key, answer } });
        return was || down;
      });
    } finally {
      underWay.delete(next.token);
    }
    if (told) {
      const people = path.join(root, 'people');
      withFile(path.join(people, 'held.json'),
        () => rowGoneIn(people, matter));
    }
    return got;
  }
  // for the Account Manager: which piece, what happened, what to do
  const piece = pieceOf(matter, order);
  const row = tellHeld(root, matter, `${piece[0].toUpperCase()}${
    piece.slice(1)} of job ${order} is held: the judge's answer could not be `
    + 'used and nothing passed. Release it and the judge is asked again '
    + `(no readable answer from ${seat}: ${why})`, order, seat,
    undefined, { clock: true });
  // marked told only once the row is there
  change((t) => Object.assign(t, { why, told: t.told ?? now,
    wakes: t.wakes ?? 0 }));
  throw heldError(row);
}
