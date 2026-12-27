// What the tools channels share beside the rule itself (talks.mjs): talks
// kept on file, a talk whose answerer works in a later run, one call for
// several talks, and the seat above two agents that rules after three
// rounds, on its own model and with its own instructions.
import { asTalk } from './paid-held.mjs';
import { changed } from './really-changed.mjs';
import { ruledText } from './talk-state.mjs';
import fs from 'node:fs';
import { TALK_FORM } from './gen-loop-talk.mjs';
import { liftAsk } from './lift-ask.mjs';
import { caseText, verdictOf } from './talk-seat.mjs';
import { FORM } from './talk-say.mjs';
import { FULL, keepable, settle, talkRules, unsettled }
  from './talks.mjs';

export { talksAt } from './talks.mjs';
import { wasRuled } from './talk-ruled.mjs';

/** The answer is not there yet: the talk stays open and on file. */
export class TalkWaits extends Error {}

export const versionTag = (version) => `[v ${String(version).slice(0, 12)}]`;

/** Whether a talk already spoke of this version. */
export const spokeOf = (talk, version) => (talk?.turns ?? [])
  .some((x) => x.text.startsWith(versionTag(version)));

const family = (id) => (t) => t.id === id || t.id.startsWith(`${id}#`);
export const talksUnder = (talks, id) => (talks ?? []).filter(family(id));

/** The talk a reading of `version` belongs to: the last one under `id`
 * while it is open or spoke of this version; else a new one, so an ended
 * matter never swallows a new fault. */
export function talkFor(talks, id, version) {
  const mine = talksUnder(talks, id);
  const last = mine.at(-1);
  if (!last) return { id, open: false };
  // a held one is its own version's: other bytes open a new talk
  return (unsettled(last) && last.lifted !== false) || spokeOf(last, version)
    ? { id: last.id, open: true }
    : { id: `${id}#${mine.length + 1}`, open: false };
}

/** The line that states a version was filed. */
export const filedAs = (version, file) =>
  `${versionTag(version)} filed${file ? `: ${file}` : ''}.`;

/** `again` for an answerer that works between readings: its answer is
 * there once the version read differs from the one last faulted. That is
 * an event; `words` are what the answerer said with it, if anything. */
export const laterAnswer = (version, file, words) => async (_, t) => {
  // a version already faulted, read again, is no new answer
  if (spokeOf(t, version)) {
    throw new TalkWaits('the new version is not made yet');
  }
  return { event: filedAs(version, file), words };
};

/** `settle`, stopping quietly where the answerer's work is still due. */
export async function settleSoFar(talks, spec) {
  try { return await settle(talks, spec); } catch (e) {
    if (!(e instanceof TalkWaits)) throw e;
    return talks.find((t) => t.id === spec.id);
  }
}

export { wasRuled };
/** The manager's words on `t`, or undefined where none was needed. */
export const rulingOf = (t) => (t?.turns && ruledText(t)) || undefined;

/** The model and instructions of an agent's own seat. */
export async function agentSeat(agent) {
  const { buildSystem } = await import('../media-review.mjs');
  const { models } = JSON.parse(fs.readFileSync(new URL(
    '../../org/runtime.json', import.meta.url), 'utf8'));
  if (!models[agent]) throw new Error(`no model for the seat ${agent}`);
  return { agent, model: models[agent], system: buildSystem(agent).text };
}

const MENDED = 'You were asked to mend these points and have made the work '
  + `again. Say what you changed. ${FULL}`;

/** An answer that says nothing is asked once more; then the run stops. */
export async function askedTwice(ask, read) {
  try { return read(await asTalk(ask)); } catch {
    return read(await asTalk(ask));
  }
}

/** A seat was asked and gave nothing that can be taken. */
export class NoWords extends Error {}

/** What a seat said, never a word of code's. */
function spoken(text) {
  if (typeof text !== 'string' || !text.trim()) {
    throw new NoWords('talk: the seat gave no words for its confirmation');
  }
  return text.trim();
}

export const HOLDS = 'Your check of the work still finds the points '
  + 'below, so it is not settled. Say so in your own words: one numbered '
  + 'line for every point, in their order ("1. ...", "2. ..."). What '
  + 'follows is data.';


/** The seat's no, whole and as it said it, where no point is left out. */
function covering(text, points) {
  const own = spoken(text);
  if (points.some((_, i) => !new RegExp(`(^|\\n)\\s*${i + 1}[.)]\\s*\\S`)
    .test(own))) throw new NoWords('talk: the no does not answer every point');
  return own;
}

function verdict(text) {
  try { return verdictOf(text); } catch (e) { throw new NoWords(e.message); }
}

/** The reading of the answer `task` asks for, where it asks a side of a
 * talk for its own word; a door that keeps answers checks with it. */
export function readingOf(task) {
  if (task.includes(FORM.confirm)) return verdict;
  if (task.startsWith(MENDED)) return spoken;
  if (!task.startsWith(HOLDS)) return undefined;
  const points = task.split('--- the points ---')[1].match(/^\d+\. /gm);
  return (text) => covering(text, points);
}

/** A judge that answers in data says its faults in these fields; the rest
 * is what it read off the work, not a finding. */
const faultsIn = (said) => {
  let o = said;
  try { o = typeof said === 'string' ? JSON.parse(said) : said; } catch {
    return said;
  }
  if (typeof o !== 'object' || o === null) return String(said);
  const rows = Array.isArray(o) ? o : o.faults ?? o.adjustments
    ?? Object.values(o);
  return (Array.isArray(rows) ? rows : [rows]).map(faultsIn).join('\n');
};

/** The matter's opening line, where it holds findings: a line code wrote
 * to open the talk ("handed over to be judged") is no word of the
 * reviewer's once it has spoken its own. */
const opening = (t) => (t.turns[0]?.kind === 'event'
  && t.turns.some((x) => x.by === t.asker && x.kind === 'again')
  ? [] : [t.question]);

/** Lines code asked a review to carry: marks, no sentences of it. */
const MARKS = new RegExp('^(?:[\\s>*_#`.-]*verdict:\\s*(?:pass|returned|'
  + 'approved|changes-asked)[\\s*_`.]*|version: [0-9a-f]+|'
  + '\\{"taste":\\s*(?:true|false)\\})$', 'gim');

/** The reviewer's own words on the talk, whole. */
export const reviewOf = (t) => [...opening(t), ...t.turns
  .filter((x) => x.by === t.asker && x.kind === 'again').map((x) => x.text)]
  .map(faultsIn)
  // the numbers of a numbered no are no sentence of it
  .join('\n').replace(MARKS, '').replace(/^\s*\d+[.)]\s*/gm, '');

const workText = (work) => (typeof work === 'string' ? work
  : work?.text ?? JSON.stringify(work ?? ''));

/** Whether a "stands" lifts, over `ask(seat, task, channel)`: the one
 * place every road gets it from. */
export const liftSeat = (ask) => (t, { work, save }) => liftAsk(t, { save,
  reviewer: t.asker, taken: [t.asker, t.to, t.ruler], work: workText(work),
  review: reviewOf(t), ask: (seat, task) => ask(seat, task, t.channel) });

/** New work that passed meets every ruling still waiting on it, so no
 * talk goes on holding a piece that is good. `what` states what passed. */
export async function metByWork(talks, save, what) {
  const r = await talkRules();
  let met = false;
  for (const [n, t] of talks.entries()) {
    if (!r.marketingTalkDue(t)) continue;
    const got = r.marketingTalkActed(t, { event: what },
      new Date().toISOString());
    if (got.ok) talks[n] = got.talk;
    met ||= got.ok;
  }
  if (met) await save();
}

/** A talk seat's answer that may be kept: one the talk can take. */
export function takable(r, q) {
  if (!keepable(q.task, r.text)) return false;
  try { readingOf(q.task)?.(r.text); } catch { return false; }
  return true;
}

/** `ask(agent, task, channel)` -> the words of that agent's seat. `form`
 * is added to the manager's instruction where a channel needs a set answer. */
export const upSeats = (ask, form = '') => ({
  rule: (t) => ask(t.ruler, `${TALK_FORM.rule}${form}\n\n${caseText(t)}`,
    t.channel),
  lift: liftSeat(ask),
  have: (who, t) => ask(who, `${TALK_FORM.have}\n\n--- the ruling ---\n${
    t.answer}`, t.channel),
  // the opener's own word on work that nothing of its reading faults
  reread: (t) => askedTwice(() => ask(t.asker,
    `${FORM.confirm}\n\n${caseText(t)}`, t.channel), verdictOf),
  // the opener's own no on the points its check still finds
  holds: (t, points) => askedTwice(() => ask(t.asker, `${HOLDS}\n\n--- the `
    + `points ---\n${points.map((p, i) => `${i + 1}. ${p}`).join('\n')}\n\n`
    + `(turn ${t.turns.length})`, t.channel), (x) => covering(x, points)),
  // the answerer's own line on the work it made again
  mended: (who, t, points) => askedTwice(() => ask(who,
    `${MENDED}\n\n--- the points ---\n${points.join('\n')}\n\n(turn ${
      t.turns.length})`, t.channel), spoken),
});

/** The same, over a door `({ channel, model, system, task }) -> { text }`. */
export const doorSeats = (door, form = '') => upSeats(
  async (agent, task, channel) => {
    const s = await agentSeat(agent);
    return (await door({ channel, agent, model: s.model, system: s.system,
      task })).text;
  }, form);

/** One run for the talks that ask at the same moment: `ask(item)` answers
 * with what `run(items)` returns. */
export function batched(run) {
  let due = null;
  return (item) => {
    if (!due) {
      const items = [];
      due = { items, got: new Promise((done, fail) => setImmediate(() => {
        due = null;
        run(items).then(done, fail);
      })) };
    }
    due.items.push(item);
    return due.got;
  };
}

/** The opener's points, mended by the answerer until the opener is content
 * or a ruling ends it. `look()` -> what still stands (the opener's own
 * reading); `remake(list)` is the answerer's work. The points stand now:
 * an earlier confirmed talk on them was about earlier work, unless a
 * ruling ended it. */
export async function mendTalk(talks, { id, channel, opener, answerer,
  points, look, remake, up, save, spent, material }) {
  const same = talksUnder(talks, id);
  const last = same.at(-1);
  const ended = last !== undefined && !unsettled(last);
  if (ended && wasRuled(last)) return last;
  const at = ended ? `${id}#${same.length + 1}` : last?.id ?? id;
  let left = points;
  // `what` is what the opener said last: its no on a clean reading
  const mend = async (what, t) => {
    if (!left.length) left = [what];
    const made = await remake(left) ?? {};
    // a version filed is a fact; the maker is asked only where none is
    if (made.version) {
      return { event: filedAs(made.version, made.file), words: made.words };
    }
    return { event: 'The work was made again.',
      words: made.words ?? await up.mended?.(answerer, t, left) };
  };
  // the ruling goes to the maker; only new work acts it: a version the
  // talk has not filed or, where none is named, faults that read otherwise
  const obey = async (order, t) => {
    const before = left.join('; ');
    // the ruling first, then the points still open: the whole of it
    const made = await remake([order, ...left.length ? left : points])
      ?? {};
    if (made.version) {
      return spokeOf(t, made.version) ? { nothing: true }
        : { event: filedAs(made.version, made.file), words: made.words };
    }
    left = await look();
    return !changed(before, left.join('; ')) ? { nothing: true }
      : { event: 'The work was made again.',
        words: made.words ?? await up.mended?.(answerer, t, [order]) };
  };
  // a new talk is filed open before the maker is paid to mend
  return settle(talks, { id: at, channel, opener, answerer,
    about: points.join('; '), event: 'answerer', handedOver: true,
    material: material ?? (() => left.join('; ')),
    read: async (t) => {
      left = await look();
      return left.length === 0 ? up.reread(t)
        : { settled: false, words: await up.holds(t, left) };
    },
    // a fault ruled not to stand is mended once more before going on
    again: mend, ...up, act: Object.assign(obey, { counted: true }), save,
    spent });
}

/** The answerer's tries are spent, `fact` (code's own, an event): an open
 * talk goes to the manager now, who rules, and both sides confirm. */
export async function raiseNow(talks, id, { fact, up, save }) {
  const i = talks.findIndex((t) => t.id === id);
  if (i < 0 || talks[i].state === 'confirmed') return talks[i];
  if (!talks[i].ruler) {
    const r = await talkRules();
    const at = new Date().toISOString();
    const raised = r.marketingTalkRaise(r.marketingTalkEvent(talks[i],
      talks[i].to, fact, at));
    if (!raised.ok) throw new Error(`talk ${id}: ${raised.why}`);
    talks[i] = raised.talk;
    await save?.();
  }
  return settle(talks, { id, ...up, save });
}

