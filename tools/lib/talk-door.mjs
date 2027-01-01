// The door a turn from one agent to another passes on the tools road: an
// ask for such a turn also asks for the points of its kind
// (org/talk-content.json), and a reply that lacks one goes back whole, to
// the same seat. The points come beside the words, never inside them.
// The client's roads (chat and support replies, notices) ask for no turn
// of a talk, so they pass as they are.
import { CONTENT, holes, pointsOf, pointsSaid }
  from './talk-content.mjs';
import { FULL } from './talk-hollow.mjs';
import { carried } from './paid-held.mjs';
import { objectOf } from './strict-answer.mjs';

/** A seat that never held the points: nothing of it is filed. */
export class Unpointed extends Error {
  constructor(seat, why, reply) {
    super(`${seat} left out: ${why.join(' ')}`);
    this.name = 'Unpointed';
    this.seat = seat;
    this.why = why;
    this.reply = reply;
  }
}

// what only an ask for a turn of a talk says
const VERDICT = ['"settled":true|false', '"confirmed": true or false',
  '"confirmed":true|false', '"stands": true or false',
  '"stands":true|false'];
const WORKED = 'You were asked to mend these points';
const HOLDS = 'Your check of the work still finds the points';
const PLAIN = [FULL, HOLDS, WORKED, '"SETTLED: "'];
// an answer that is itself asked as data, with no verdict in it
const WORDED = 'In "words", each in';

// the names a prompt gives its yes or no; `wrong` true is the no
const FLAGS = ['settled', 'confirmed', 'stands', 'agrees', 'usable',
  'wrong'];

/** The fields a prompt itself says a yes and a no hold, and the flag it
 * names them by: the door judges by these and asks for no others. */
function statedPair(asked) {
  const said = (side) => Object.keys(CONTENT.kinds).find((k) => asked
    .includes(`Where ${side}: ${pointsSaid(k)}.`));
  const yes = said('yes');
  const no = yes && said('no');
  if (!no) return undefined;
  return { yes, no, flag: FLAGS.find((f) => new RegExp(
    `"${f}":\\s*(true|false)`).test(asked)) };
}

/** The kind `v`'s flag says under `pair`, where it holds the flag. */
function sideOf(v, pair) {
  const said = v?.[pair.flag];
  if (typeof said !== 'boolean') return undefined;
  return (pair.flag === 'wrong' ? !said : said) ? pair.yes : pair.no;
}

/** How the turn asked for by `o` is answered, or nothing where `o` asks
 * for no turn: `json` with a verdict field, or plain words. */
export function turnAsked(o) {
  const asked = `${o.system ?? ''}\n${o.task}`;
  if (o.work || o.pointsOnly) return undefined;
  // some asks already have a "points" field of their own, a list of checks
  const field = /"points"\s*:\s*\[/.test(asked) ? 'message' : 'points';
  // a channel says itself where its ask has no mark of a turn
  if (o.turn) return { json: true, kind: o.turn, field };
  const pair = statedPair(asked);
  if (pair) return { json: true, field, pair };
  if (VERDICT.some((m) => asked.includes(m))) return { json: true, field };
  if (asked.includes(WORDED)) {
    return { json: true, kind: 'answer', field };
  }
  if (!PLAIN.some((m) => asked.includes(m))) return undefined;
  const kind = asked.includes(WORKED) ? 'work'
    : asked.includes(HOLDS) ? 'change'
      : asked.includes('"SETTLED: "') ? 'approval' : 'answer';
  return { json: false, kind };
}

// no quote marks in the ask: the seat's own ask names its fields by them,
// and what reads an ask must not take one of these for one of those
const entry = (points) => `[{${points.map((p) => `${p.id}: ${p.holds}`)
  .join(', ')}}]`;

/** The fields of `points` for a message of `kind`. */
function fields(kind) {
  const { each } = CONTENT.kinds[kind];
  return [...pointsOf(kind).map((p) => `${p.id}: ${p.as
    ? `${p.holds}: ${entry(CONTENT.kinds[p.as].each.points)} or None: `
      + 'and why' : p.holds}`),
  ...each ? [`${each.field}: ${entry(each.points)}`] : []].join('; ');
}

const RULES = `${CONTENT.empty.rule} ${CONTENT.wish}`;

const ADD = (name) => `Add a field named ${name} to the JSON object (to `
  + 'each entry, where it lists several), an object with each point its '
  + 'own field. Your words stay as long as they are. ';

/** The same fields the prompt's own words ask for, side by side. */
function pairAsk({ yes, no, flag }, name) {
  const when = (side) => (flag
    ? `Where ${flag} is ${flag === 'wrong' ? !side : side}`
    : `Where your answer is ${side ? 'yes' : 'no'}`);
  if (yes === no) return `${ADD(name)}${name} holds ${fields(yes)}. ${RULES}`;
  return `${ADD(name)}${when(true)}, ${name} holds ${fields(yes)}. ${
    when(false)}, ${name} holds ${fields(no)}. ${RULES}`;
}

/** The words that ask for the points beside the reply. */
export function pointsAsk({ json, kind, pair, field: name = 'points' }) {
  if (!json) {
    return 'End with one last line, after all else: POINTS: {one JSON '
      + `object holding ${fields(kind)}}. ${RULES}`;
  }
  if (pair) return pairAsk(pair, name);
  const { moves } = CONTENT;
  const shapes = Object.values(moves).slice(0, 3).map(({ field, of }) =>
    Object.entries(of).map(([yes, k]) => `Where ${field} is ${yes}, `
      + `${name} holds ${fields(k)}.`).join(' '));
  return `${ADD(name)}${[...new Set(shapes)].join(' ')} `
    + (kind ? `With no such field, ${name} holds ${fields(kind)}. ` : '')
    + RULES;
}

/** The kind of the turn an object with a verdict in it makes. */
function kindOf(v) {
  for (const { field, of } of Object.values(CONTENT.moves)) {
    if (typeof v?.[field] === 'boolean') return of[v[field]];
  }
  return undefined;
}

/** Every object in `v` that holds a verdict. */
function verdicts(v, pair) {
  if (!v || typeof v !== 'object') return [];
  if (pair?.flag ? sideOf(v, pair) : kindOf(v)) return [v];
  return Object.values(v).flatMap((x) => verdicts(x, pair));
}

/** With no flag, either side's fields whole are an answer. */
const eitherOf = (pair, points) => (holes(pair.yes, points).length
  ? pair.no : pair.yes);

const isText = (v) => typeof v === 'string';
const texts = (v) => isText(v) || (Array.isArray(v) && v.every((e) => e
  && typeof e === 'object' && Object.values(e).every(isText)));
/** Only what a turn may hold (MarketingTalkPoints). */
const clean = (p) => Object.fromEntries(Object.entries(p ?? {})
  .filter(([, v]) => texts(v)));

const heard = new Map();
/** The points the seat gave with `words`, for the turn that files them. */
export const pointsFor = (words) => heard.get(String(words).trim());

/** Each turn of `t` gets the points given with its words. */
export function withPoints(t) {
  for (const x of t?.turns ?? []) {
    if (x.points || x.kind === 'event') continue;
    const got = pointsFor(x.text);
    if (got) x.points = got;
  }
  return t;
}

const POINTS = /(?:^|\n)[\s*`]*POINTS:\s*(\{[\s\S]*\})[\s`*]*$/;

/** The plain reply without its points line, and what is missing. */
function readPlain(text, kind) {
  const m = POINTS.exec(text);
  const points = m ? objectOf(m[1])?.value : undefined;
  const words = (m ? text.slice(0, m.index) : text).trim();
  return { text: words, why: holes(kind, points ?? {}),
    turns: [{ words, points }] };
}

/** The JSON reply without its points, and what is missing. */
function readJson(text, kind = 'answer', name = 'points', pair) {
  const got = objectOf(text);
  const value = got?.value;
  const listed = verdicts(value, pair);
  // an answer in "reasons" is filed as they read, joined
  const spoken = (v) => v?.words ?? value?.words
    ?? (Array.isArray(v?.reasons) ? v.reasons.join('; ').trim() : undefined);
  // one entry alone may have its points beside it
  const beside = listed.length === 1 ? value?.[name] : undefined;
  const turns = (listed.length ? listed : [value]).map((v) => ({
    words: spoken(v), points: v?.[name] ?? beside, v }));
  const why = turns.flatMap(({ points, v }) => {
    const held = points && !Array.isArray(points) ? points : {};
    if (!pair) return holes(kindOf(v) ?? kind, held);
    return holes(sideOf(v, pair) ?? eitherOf(pair, held), held);
  });
  if (why.length || !value) return { text, why, turns };
  for (const v of [value, ...turns.map((x) => x.v)]) if (v) delete v[name];
  return { text: got.beside ? text : JSON.stringify(value), why, turns };
}

/** A colleague's question in place of the work: a turn of its own. */
const asks = (text) => /^\s*(```(json)?\s*)?\{\s*"ask"/.test(text);

/** `text` read as the reply to the turn `how` asked for. */
export function readTurn(how, text) {
  // no verdict where one was asked: no turn is made of it, and the talk's
  // own asking again takes it from here
  const unflagged = how.pair && !how.pair.flag;
  if (how.json && !how.kind && !unflagged
    && !verdicts(objectOf(text).value, how.pair).length) {
    return { text, why: [], turns: [] };
  }
  if (how.json) return readJson(text, how.kind, how.field, how.pair);
  return readPlain(text, asks(text) ? 'question' : how.kind);
}

/** `send` behind the door: `send(o)` is one call giving { text };
 * `seat()` names who is being asked. Asked once: a reply that lacks a
 * point is thrown back with its why, for the seat's next due call. */
export const pointed = (send, seat = () => undefined) => async (o) => {
  const how = turnAsked(o);
  if (!how) return send(o);
  const task = [o.task, pointsAsk(how), ...carried(seat())].join('\n');
  // an answer that lacks a point is never kept as paid for
  const read = (text) => {
    const got = readTurn(how, text);
    return !got.why.length && (o.read ? o.read(got.text) : true);
  };
  const r = await send({ ...o, task, read });
  const got = readTurn(how, r.text);
  if (got.why.length) {
    throw new Unpointed(seat() ?? o.channel ?? 'the seat', got.why, r.text);
  }
  for (const { words, points } of got.turns) {
    if (isText(words) && points) heard.set(words.trim(), clean(points));
  }
  return { ...r, text: got.text };
};
