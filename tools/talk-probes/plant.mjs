// A planted ruling (tools/talk-ruled.test.mjs). Under TALK_PLANT every
// ruling a stand-in gives says the work does not stand, in words no code
// holds. What the stand-ins are asked after it shows whether the maker was
// handed those words. TALK_PLANT=same makes each stand-in then give what it
// gave before: a maker that changes nothing.
// TALK_PLANT=fresh makes each then give new work. A run that asks more than
// TALK_CAP times never ends: it is stopped and says so. TALK_PLANT=unhad1
// and unhad2: the ruling lets the work stand, and the first or the second
// side asked to say it has the ruling never does.
import 'tsx';
import { appendFileSync, writeSync } from 'node:fs';
import fs from 'node:fs';
import path from 'node:path';
import { folders, heldRows, released, ruledTalks, talkEnds,
  talkChannels, told, unconfirmed }
  from './shelf.mjs';

import { end, walkEnd } from './held-end.mjs';
import { renewed } from './renewed.mjs';
import { onReplay } from '../lib/call-journal.mjs';
import { TALK } from './talk-asks.mjs';
import { muted, muteRuns, muting } from './mute.mjs';

export const SHORT = 'PLANTED-RULING 7Q: move the thing that was named';
/** A ruling of 2,500 characters and more, its last sentence its own. */
export const LONG = `${SHORT}. ${Array.from({ length: 66 }, (_, n) =>
  `Point ${n + 1} of the ruling stands as said.`).join(' ')} `
  + 'THE-LAST-SENTENCE-9K stands too.';
/** `two`: a side asks on the ruling, and the manager adds to it. */
export const SECOND = 'SECOND-RULING 5M: the other thing changes too.';
export const MARK = ['whole', 'two'].includes(process.env.TALK_PLANT)
  ? LONG : SHORT;
export const seen = { ruled: 0, reached: 0, fresh: 0, calls: 0,
  remade: 0, made: [], released: 0, told: 0, left: [],
  refused: 0, step: undefined, files: new Set(),
  at: new Set(), after: 0, ruledOn: 0, lost: [], second: undefined,
  open: [], asks: 0, opened: [], ruledMade: 0 };

// a ruling's call site is many awaits down
Error.stackTraceLimit = 80;
const mode = () => process.env.TALK_PLANT;
// The walk to `acted`: under `fresh` the maker's stand-in adds DONE to its
// new work only where its own prompt holds the ruling whole, and the judge
// passes only work it is handed that carries it. `old`: the maker gives the
// work as it was, and the talk must not end acted.
export const DONE = 'MOVED7Q';
export const walking = () => ['fresh', 'old'].includes(mode()) || muting();
/** The same, once the ruling is given: what a probe sets up before it is
 * judged as it always was. */
export const walkingRuled = () => walking() && seen.ruled > 0;

/** True where `x`, a prompt or what was sent with it, holds `mark`. */
function holds(x, mark, been = new Set()) {
  if (typeof x === 'string') return x.includes(mark);
  if (ArrayBuffer.isView(x)) return Buffer.from(x).includes(mark);
  if (!x || typeof x !== 'object' || been.has(x)) return false;
  been.add(x);
  return Object.values(x).some((y) => holds(y, mark, been));
}

/** What the maker's stand-in adds to the work it makes now, or ''. */
export const makes = (...given) => ((mode() === 'fresh' || muting())
  && holds(given, MARK) ? ` ${DONE}` : '');
/** True where what the judge is handed carries that change. */
export const seesNew = (...given) => holds(given, DONE);

/** That judge's yes, point by point, as the shared check asks it. */
export const PASSED = JSON.stringify({ points: [{ point: 'the thing',
  says: 'it is moved' }], settled: true, words: 'It is right now.' });
// `stop1`, `stop2`: as unhad, but the run stops as that side is asked;
// `late1`, `late2`: it refuses, and the held talk is then released. In both
// the yes comes on the second run. `quiet1`, `quiet2`: it says nothing at
// all, the clock moves on past the first come-back, and nobody releases.
// `twice1`, `twice2`: held, released, held again, released, then the yes
const unhad = () => Number(/^(?:unhad|stop|late|quiet|twice)(\d)$/
  .exec(mode())?.[1] ?? 0);
const quiet = () => mode()?.startsWith('quiet');
const stops = () => mode()?.startsWith('stop');
const comes = () => rerun && (/^(stop|late|quiet)/.test(mode())
  || (mode()?.startsWith('twice') && seen.second !== undefined));
let agreed = 0;
let rerun = false;
const json = (v) => { try { return JSON.parse(v); } catch { return null; } };
const textOf = (v) => (typeof v === 'string' ? v : v?.text);
const args = (a) => { try { return JSON.stringify(a) ?? ''; } catch {
  return ''; } };
const callers = () => [...new Error().stack.matchAll(
  /\/(tools\/(?!talk-probes)[\w./-]+?\.mjs):(\d+)/g)]
  .map((m) => ({ file: m[1], at: `${m[1]}:${m[2]}` }));

/** True where the code asks a side to confirm it has a ruling: its
 * answer is an acknowledgement, never the ruled work. */
const having = () => /\bconfirmHad\b/.test(new Error().stack);
// `proceed` is how a ruling says the same where it has no `stands`
/** The stand-in's reply, with a ruling turned against the work. */
function turned(out, files, given) {
  const said = json(textOf(out)) ?? (typeof out === 'object' ? out : null);
  const flag = ['stands', 'proceed'].find((k) => typeof said?.[k]
    === 'boolean');
  if (!flag) return out;
  seen.ruled += 1;
  files.forEach((f) => {
    seen.files.add(f.file);
    seen.at.add(f.at);
  });
  return inShape(out, { ...said, [flag]: unhad() > 0 || mode() === 'unhad0',
    // the manager asked again with the side's question before them
    words: mode() === 'two' && given.includes('Which thing?') ? SECOND
      : MARK });
}

/** `mine` as the reply `out` was shaped. */
function inShape(out, mine) {
  if (typeof out === 'string') return JSON.stringify(mine);
  return 'text' in out ? { ...out, text: JSON.stringify(mine) } : mine;
}

/** No word at all, in the shape `v` came in. */
const silent = (v) => {
  if (typeof v === 'string') return '';
  return 'text' in v ? { ...v, text: '' } : {};
};

/** Under `unhad1` nobody asked to have a ruling says yes; under `unhad2`
 * the first asked does, and whoever is asked after never does. */
function refusing(v) {
  if (agreed < unhad() - 1) {
    agreed += 1;
    return v;
  }
  seen.refused += 1;
  if (stops()) throw new Error('planted: the run stopped here');
  if (quiet()) return silent(v);
  return inShape(v, { confirmed: false, words: 'Say it again.' });
}

/** Who was asked: a role named first, else what the call says of its
 * seat; `loose` leaves out the step, which a mend may name anew. */
const keys = ([q]) => {
  if (typeof q === 'string') return { exact: q, loose: q };
  const who = [q?.agent ?? q?.seat ?? q?.role, q?.model, q?.system
    ?.slice(0, 300)];
  return { exact: JSON.stringify([...who, q?.step, q?.channel]),
    loose: JSON.stringify(who) };
};

/** A session's seat speaks by `emit`, not by what the call returns: each
 * message goes through `out` as a reply does. */
function heard(a, out, said) {
  const [q, ...rest] = a;
  if (typeof q?.emit !== 'function') return a;
  const emit = (e) => {
    if (e?.kind !== 'message') return q.emit(e);
    said.message = true;
    return q.emit({ ...e, text: out(e.text) });
  };
  return [{ ...q, emit }, ...rest];
}

function counted() {
  seen.calls += 1;
  // a silent checker reruns the road many times over
  const cap = Number(process.env.TALK_CAP ?? (muting() ? 2000 : 200));
  if (seen.calls <= cap) return;
  writeSync(1, `PLANT ${JSON.stringify({ looped: true, calls: seen.calls,
    ruled: seen.ruled })}\n`);
  process.exit(0);
}

/** A yes or no to "have you this ruling", however the seat shapes it and
 * whichever code asked. */
function asksHave(v, given, asked) {
  const said = json(textOf(v)) ?? (typeof v === 'object' ? v : null);
  return typeof said?.confirmed === 'boolean'
    // the answer's quoted field, as a question names it: the word alone
    // stands in agents' own instructions
    && (asked || /"confirmed\\*"|"have"/.test(given));
}

const worded = async (fn, read) => {
  try { return String(await read(await fn()) ?? ''); } catch (e) {
    return String(e.message || e);
  }
};

/** A seat that only looks at what is there: on the second run its call is
 * no new make. Every other call that is no talk counts as one. */
export const reading = (fn) => (...a) => {
  const [n, m] = [seen.remade, seen.made.length];
  const got = fn(...a);
  seen.remade = n;
  seen.made.length = m;
  return got;
};

export const SAME = true;

/** Takes the card journal's kept answers away. */
function loseKept() {
  for (const dir of folders()) {
    fs.readdirSync(dir, { recursive: true }).map(String)
      .filter((n) => /journal\/cards\/[0-9a-f]+-\d+\.json$/.test(n))
      .forEach((n) => fs.unlinkSync(path.join(dir, n)));
  }
}

/** `twice`: released, held again, released again. */
async function once(fn, read) {
  // `agreed` stays: the side still missing is never handed its yes here
  seen.opened.push(await released());
  seen.second = await worded(fn, read);
  seen.opened.push(await released());
}

/** One more run of the same command; `after` counts what it made, apart
 * from what the second run did. */
async function later(fn, read) {
  const [n, m] = [seen.remade, seen.made.length];
  seen.third = await worded(fn, read);
  seen.after = seen.remade - n;
  seen.remade = n;
  seen.made.length = m;
}

/** The clock as it stands after `minutes` more; gives back what puts it
 * right. */
export function movedOn(minutes) {
  const Real = Date;
  const now = () => Real.now() + minutes * 60_000;
  globalThis.Date = class extends Real {
    constructor(...a) { super(...(a.length ? a : [now()])); }
    static now() { return now(); }
  };
  return () => { globalThis.Date = Real; };
}

/** The sweep that opens a due row by the clock, where one is named:
 * TALK_SWEEP=<file>#<export>, called with each folder the probe wrote. */
async function swept() {
  const [file, name] = (process.env.TALK_SWEEP ?? '').split('#');
  if (!file) return;
  const sweep = (await import(path.resolve(file)))[name];
  for (const dir of folders()) await sweep(dir);
}

/** The same command after what closes the hold: a yes asked for now is
 * given, and what it makes is the close's own. */
async function closing(fn, read) {
  rerun = true;
  const words = await worded(fn, read);
  rerun = false;
  return words;
}

/** What the step of a probe did after its ruling: `fn` is the flow's own
 * call, `read` the words its gate holds it with ('' where it went on). A
 * call that throws is a step held, in its words. `again` is the same
 * command on the same state, nothing answered in between: SAME where `fn`
 * is that command. */
export async function step(fn, read = () => '', again) {
  // the silent checker speaks for the step alone, not a probe's other cases
  seen.inStep = true;
  let got;
  let failed;
  try { got = await fn(); } catch (e) { failed = e; }
  seen.step = failed ? String(failed.message || failed)
    : String(await read(got) ?? '');
  // a probe with no second command of its own runs the same one again
  if (muting()) again ??= SAME;
  if (again) {
    seen.rows0 = heldRows().length;
    const team = `${process.env.MF_JOBS_ROOT}/held.json`;
    seen.team0 = fs.existsSync(team)
      ? JSON.parse(fs.readFileSync(team, 'utf8')).length : 0;
    if (mode()?.startsWith('late')) seen.released += await released();
    // TALK_NOWAIT: the list's own test leaves a listed kind unmoved
    // a stopped call waits its gap like any: the clock moves past it,
    // but not where the road says nobody is to be asked. A side that has
    // said the same words twice waits 50 minutes, the longest these
    // roads reach
    if (muting()) {
      rerun = true;
      await muteRuns(async () => {
        seen.again = await worded(again === SAME ? fn : again, read);
      // the clock's own release of a due row, as the job runner makes it
      }, movedOn, async () => {
        await swept();
        await released(true);
      });
      rerun = false;
      seen.ends = talkEnds();
      seen.rowsLeft = heldRows().length;
      if (failed) throw failed;
      return got;
    }
    const due = quiet() || (stops() && !process.env.TALK_NOWAIT
      && !end.truth?.stop?.asks?.every((n) => n === 0));
    const back = due ? movedOn(51) : undefined;
    if (back) await swept();
    // where the tree has the clock's release (TALK_CLOCK=1), use it
    if (back && process.env.TALK_CLOCK) await released(true);
    const ruled = ruledTalks();
    // the planted double buy: the kept answers are lost before the rerun
    if (process.env.TALK_DOUBLE) loseKept();
    rerun = true;
    if (mode()?.startsWith('twice')) await once(again === SAME ? fn : again,
      read);
    seen.again = await worded(again === SAME ? fn : again, read);
    seen.self = seen.again === '';
    // a side silent past the clock's asking: a row stands, and its own way
    // out, the account manager's answer, must end it
    if (quiet() && seen.again && heldRows().length) {
      seen.released += await released();
      seen.again = await worded(again === SAME ? fn : again, read);
    }
    // a third run, once it went on: what a ruling ordered is done once
    if (seen.again === '') await later(again === SAME ? fn : again, read);
    rerun = false;
    seen.open = unconfirmed();
    seen.channels = talkChannels();
    seen.ruledOn = ruled.length;
    const now = new Set(ruledTalks());
    seen.lost = ruled.filter((id) => !now.has(id));
    back?.();
    seen.told = told();
    seen.left = seen.again ? [] : heldRows().map((r) => r.matter);
    await walkEnd(mode()?.replace(/\d$/, ''), { seen, heldRows,
      rerun: () => closing(again === SAME ? fn : again, read) });
  }
  if (failed) throw failed;
  return got;
}

/** `fn` under the plant; itself where nothing is planted. Under `same`
 * each seat gives its own last work from before the ruling again, never a
 * ruling and never another seat's words. */
export function plant(fn) {
  if (!mode()) return fn;
  const work = new Map();
  // what the first run paid for: after a stop only that can be bought again
  const paid = new Map();
  const had = new Map();
  const add = (to, k) => to.set(k, (to.get(k) ?? 0) + 1);
  onReplay.add((q) => { if (rerun) add(had, args([q])); });
  return (...a) => {
    counted();
    const files = callers();
    const after = seen.ruled > 0;
    const given = args(a);
    const asked = having();
    const { exact, loose } = keys(a);
    // on the second run only a talk may be asked: nothing is made
    const made = !asked && !TALK.test(given);
    if (!rerun && made) add(paid, given);
    // a run stopped early has work it never reached: a first buy is no
    // double one; one more than the replays of what was paid is
    const again = rerun && made && (had.get(given) ?? 0) < (paid.get(given)
      ?? 0);
    if (rerun && made) add(had, given);
    // the two seats of a "stands" are asked when the ruled talk ends, so a
    // first asking here is no second purchase; the same one again is
    const seats = given.includes('--- the sentences ---');
    if (rerun && made && (again || (!stops() && !seats))) {
      seen.remade += 1;
      seen.made.push(given.slice(0, 160));
      if (given.includes(MARK)) seen.ruledMade += 1;
    }
    const out = (v) => {
      if (rerun && asksHave(v, given, asked)) seen.asks += 1;
      const have = unhad() ? asksHave(v, given, asked)
        : asked && typeof json(textOf(v))?.confirmed === 'boolean';
      if (mode() === 'two' && !seen.refused && seen.ruled > 0
        && asksHave(v, given, asked)) {
        seen.refused += 1;
        return inShape(v, { confirmed: false, words: 'Which thing?' });
      }
      if (have && unhad() && seen.ruled > 0 && !comes()) {
        return refusing(v);
      }
      // unhad0: the same standing ruling, confirmed by both
      const ours = muting() && seen.inStep && seen.ruled > 0;
      const mine = ours ? muted(given, (x) => (
        inShape(v, x)), v) : undefined;
      if (mine !== undefined) return mine;
      const made = turned(v, files, given);
      if (made !== v || have) return made;
      if (!after) {
        work.set(exact, v).set(loose, v);
        return v;
      }
      if (given.includes(MARK)) seen.reached += 1;
      // what a seat other than one saying it has the ruling is sent
      if (process.env.TALK_PROMPTS && !asked) {
        appendFileSync(process.env.TALK_PROMPTS,
          `${JSON.stringify(given)}\n`);
      }
      if ((mode() === 'fresh' || muting()) && !asked && !TALK.test(given)) {
        return renewed(v, seen.calls, inShape);
      }
      if (mode() !== 'same') return v;
      const had = work.has(exact) ? exact : loose;
      if (!work.has(had)) seen.fresh += 1;
      return work.has(had) ? work.get(had) : v;
    };
    const said = {};
    const r = fn(...heard(a, out, said));
    // what a session said was judged as it was said
    const done = (v) => (said.message ? v : out(v));
    return typeof r?.then === 'function' ? r.then(done) : done(r);
  };
}
