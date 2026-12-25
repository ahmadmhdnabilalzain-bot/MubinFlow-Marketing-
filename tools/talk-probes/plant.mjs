// A planted ruling (tools/talk-ruled.test.mjs). Under TALK_PLANT every
// ruling a stand-in gives says the work does not stand, in words no code
// holds. What the stand-ins are asked after it shows whether the maker was
// handed those words. TALK_PLANT=same makes each stand-in then give what it
// gave before: a maker that changes nothing. A run that asks more than
// TALK_CAP times never ends: it is stopped and says so. TALK_PLANT=unhad1
// and unhad2: the ruling lets the work stand, and the first or the second
// side asked to say it has the ruling never does.
import { writeSync } from 'node:fs';

export const MARK = 'PLANTED-RULING 7Q: move the thing that was named';
export const seen = { ruled: 0, reached: 0, fresh: 0, calls: 0,
  refused: 0, step: undefined, files: new Set(),
  at: new Set() };

// a ruling's call site is many awaits down
Error.stackTraceLimit = 80;
const mode = () => process.env.TALK_PLANT;
const unhad = () => Number(/^unhad(\d)$/.exec(mode())?.[1] ?? 0);
const sides = [];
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
function turned(out, files) {
  const said = json(textOf(out)) ?? (typeof out === 'object' ? out : null);
  const flag = ['stands', 'proceed'].find((k) => typeof said?.[k]
    === 'boolean');
  if (!flag) return out;
  seen.ruled += 1;
  files.forEach((f) => {
    seen.files.add(f.file);
    seen.at.add(f.at);
  });
  return inShape(out, { ...said, [flag]: mode().startsWith('unhad'),
    words: MARK });
}

/** `mine` as the reply `out` was shaped. */
function inShape(out, mine) {
  if (typeof out === 'string') return JSON.stringify(mine);
  return 'text' in out ? { ...out, text: JSON.stringify(mine) } : mine;
}

/** Under `unhad`: the chosen side's "no, say it again", for ever. */
function refusing(v, who) {
  if (!sides.includes(who)) sides.push(who);
  if (sides.indexOf(who) !== unhad() - 1) return v;
  seen.refused += 1;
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
  if (seen.calls <= Number(process.env.TALK_CAP ?? 200)) return;
  writeSync(1, `PLANT ${JSON.stringify({ looped: true, calls: seen.calls,
    ruled: seen.ruled })}\n`);
  process.exit(0);
}

/** Who was asked to confirm: the seat by name, else what the call says. */
const sideOf = ([q], loose) => (typeof q === 'string' ? q
  : q?.role ?? q?.agent ?? q?.seat ?? loose);

/** A yes or no to "have you this ruling", however the seat shapes it and
 * whichever code asked. */
function asksHave(v, given, asked) {
  const said = json(textOf(v)) ?? (typeof v === 'object' ? v : null);
  return typeof said?.confirmed === 'boolean'
    && (asked || /confirmed|"have"/.test(given));
}

/** What the step of a probe did after its ruling: `fn` is the flow's own
 * call, `read` the words its gate holds it with ('' where it went on). A
 * call that throws is a step held, in its words. */
export async function step(fn, read = () => '') {
  try {
    const got = await fn();
    seen.step = String(await read(got) ?? '');
    return got;
  } catch (e) {
    seen.step = String(e.message || e);
    throw e;
  }
}

/** `fn` under the plant; itself where nothing is planted. Under `same`
 * each seat gives its own last work from before the ruling again, never a
 * ruling and never another seat's words. */
export function plant(fn) {
  if (!mode()) return fn;
  const work = new Map();
  return (...a) => {
    counted();
    const files = callers();
    const after = seen.ruled > 0;
    const given = args(a);
    const asked = having();
    const { exact, loose } = keys(a);
    const out = (v) => {
      const have = unhad() ? asksHave(v, given, asked)
        : asked && typeof json(textOf(v))?.confirmed === 'boolean';
      if (have && unhad()) return refusing(v, sideOf(a, loose));
      // unhad0: the same standing ruling, confirmed by both
      const made = turned(v, files);
      if (made !== v || have) return made;
      if (!after) {
        work.set(exact, v).set(loose, v);
        return v;
      }
      if (given.includes(MARK)) seen.reached += 1;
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
