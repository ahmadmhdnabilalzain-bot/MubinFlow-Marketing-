// What a message between agents must hold. The kinds and their points are
// data (org/talk-content.json); the ask, the shape and the door read them
// there. Nothing is counted, cut or summed up: a point is there or not.
// imported, not read: the web app bundles this file
import { aloneOf } from './strict-answer.mjs';
import DATA from '../../org/talk-content.json' with { type: 'json' };
import { ASKINGS, hollowAt } from './talk-hollow.mjs';

export const CONTENT = DATA;

function kindOf(kind) {
  const k = CONTENT.kinds[kind];
  if (!k) throw new Error(`no kind of message "${kind}"`);
  return k;
}

/** The points a message of `kind` holds itself, the common ones first. */
export const pointsOf = (kind) => [...CONTENT.every, ...kindOf(kind).points];

/** The points of each entry of a list the message holds. */
const entryPoints = (kind) => kindOf(kind).each?.points;

const text = { type: 'string' };
const object = (properties) => ({ type: 'object', properties,
  required: Object.keys(properties), additionalProperties: false });
const list = (points) => ({ type: 'array',
  items: object(Object.fromEntries(points.map((p) => [p.id, text]))) });

/** The JSON schema of a message of `kind`, for a door that forces one. A
 * point that is itself a list may instead say "None: " and why. */
export function shapeOf(kind) {
  const own = pointsOf(kind).map((p) => [p.id, p.as
    ? { anyOf: [list(entryPoints(p.as)), text] } : text]);
  const { each } = kindOf(kind);
  return object(Object.fromEntries([...own,
    ...each ? [[each.field, list(each.points)]] : []]));
}

const lines = (points) => points.map((p) => `- ${p.id}: ${p.holds}`
  + (p.as ? ` (a list, each with the points of "${p.as}")` : ''));

/** The words that ask a seat for a message of `kind`. */
export function askOf(kind) {
  const { is, each } = kindOf(kind);
  return [`Reply with one JSON object only: ${is}, each point in full.`,
    ...lines(pointsOf(kind)),
    ...each ? [`- ${each.field}: a list, one entry each, with:`,
      ...lines(each.points)] : [],
    CONTENT.empty.rule, CONTENT.wish].join('\n');
}

/** An empty list is said in words: "None: " and why. */
const noneBecause = (v) => typeof v === 'string'
  && /^none\b[\s:,;-]+\S/i.test(v.trim());

/** Why `kind` may not go from this role to that one, or nothing. */
function wrongRoad(kind, { from, to, ruled } = {}) {
  if (!from) return [];
  const road = `${from}>${to}`;
  const late = CONTENT.after_decision;
  const instead = ruled && late.from_to.includes(road) && late.never[kind];
  if (instead) {
    return [`Sent back. After a decision the ${from} does not send `
      + `${kindOf(kind).is} to the ${to}: ask ${kindOf(instead).is}.`];
  }
  return kindOf(kind).routes.includes(road) ? []
    : [`Sent back. A ${from} does not send ${kindOf(kind).is} to a ${to}.`];
}

const refusal = (kind, p) => CONTENT.refusal
  .replace('{kind}', kindOf(kind).is.replace(/^./, (c) => c.toUpperCase()))
  .replace('{holds}', p.holds);

/** Every point a message of `kind` may label, its entries' among them. */
const labels = (kind) => [...pointsOf(kind),
  ...kindOf(kind).each?.points ?? [],
  ...kindOf(kind).points.flatMap((p) => (p.as ? entryPoints(p.as) : []))];

const LABEL = /^[\s*-]*([a-z]+)\**\s*:\**(.*)$/i;

/** The labelled lines of `words`: each id with every value given for it,
 * a value running on until the next label. */
function labelled(words, ids) {
  const got = new Map();
  let at = null;
  for (const line of String(words ?? '').split('\n')) {
    const m = LABEL.exec(line);
    const id = m?.[1].toLowerCase();
    if (ids.has(id)) {
      at = got.get(id) ?? [];
      got.set(id, at);
      at.push(m[2]);
    } else if (at) at[at.length - 1] += `\n${line}`;
  }
  return got;
}

/** Each part a turn's words of `kind` lack, as the sentence that sends it
 * back; [] where whole. One check for the model door and the write. */
export function lineHoles(kind, words) {
  const got = labelled(words, new Set(labels(kind).map((p) => p.id)));
  const lacks = (from, p, entries = 1) => {
    const values = got.get(p.id) ?? [];
    const bare = values.some((v) => hollowAt(p.id, v.trim()));
    return values.length >= entries && !bare
      ? [] : [`${refusal(from, p)} (line "${p.id}:")`];
  };
  // every entry of a list carries every one of its lines
  const each = (from, points) => {
    const n = Math.max(1, ...points.map((p) => got.get(p.id)?.length ?? 0));
    return points.flatMap((p) => lacks(from, p, n));
  };
  return [...pointsOf(kind).flatMap((p) => {
    if (!p.as) return lacks(kind, p);
    const list = got.get(p.id) ?? [];
    return list.some((v) => noneBecause(v)) ? []
      : each(p.as, entryPoints(p.as));
  }), ...each(kind, kindOf(kind).each?.points ?? [])];
}

/** The words that ask for a turn of `kind` as labelled lines. */
export function linesAsk(kind) {
  const { is } = kindOf(kind);
  return [`Your words are ${is}. Give each of these on its own line, as `
    + '"name: what it is", each in full:',
  ...labels(kind).map((p) => `${p.id}: ${p.holds}`
    + (p.as ? ' (lines below, or "None: " and why)' : '')),
  CONTENT.empty.rule, CONTENT.wish].join('\n');
}

const parsed = (reply) => {
  if (typeof reply !== 'string') return reply;
  return aloneOf(reply) ?? {};
};

/** The holes of the list `v`, whose entries are `kind`'s; an empty or
 * missing list is one hole. */
function entryHoles(kind, v, none) {
  if (!Array.isArray(v) || !v.length) return [refusal(kind, none)];
  return v.flatMap((entry, i) => entryPoints(kind)
    .filter((p) => hollowAt(p.id, entry?.[p.id] ?? ''))
    .map((p) => `${refusal(kind, p)} (entry ${i + 1})`));
}

/** Each thing `message` of `kind` fails to hold, as the sentence that sends
 * it back. `questions`: how many an answer has to answer. */
export function holes(kind, message, opts = {}) {
  const { questions } = opts;
  const road = wrongRoad(kind, opts);
  if (road.length) return road;
  const m = parsed(message) ?? {};
  const { each } = kindOf(kind);
  const own = pointsOf(kind).flatMap((p) => {
    if (p.as) {
      return noneBecause(m[p.id]) ? [] : entryHoles(p.as, m[p.id], p);
    }
    return hollowAt(p.id, m[p.id] ?? '') ? [refusal(kind, p)] : [];
  });
  if (!each) return own;
  const listed = entryHoles(kind, m[each.field],
    { holds: `its ${each.field}, one by one` });
  const short = questions > (m[each.field]?.length ?? 0) && !listed.length;
  return [...own, ...listed, ...short
    ? [refusal(kind, { holds: `an answer to each of ${questions}` })] : []];
}

/** The door: `ask(task)` until its reply holds every point of `kind`, the
 * reasons sent back whole each time. `message` is undefined where it never
 * did; `holes` then says why, and the caller's talk stays open. */
export async function fullAsk(ask, kind, task, opts) {
  let why = [];
  for (let n = 0; n < ASKINGS; n += 1) {
    const reply = await ask([task, askOf(kind), ...why].join('\n'));
    why = holes(kind, reply, opts);
    if (!why.length) return { message: parsed(reply), holes: why };
  }
  return { message: undefined, holes: why };
}

/** What a message of `kind` holds, as a prompt's own words say it. */
export const pointsSaid = (kind) => [...pointsOf(kind),
  ...CONTENT.kinds[kind].each?.points ?? []].map((p) => p.holds).join('; ');

/** The words that ask what "words" holds, from org/talk-content.json:
 * `no`, where the reply may say no. */
export const holds = (yes, no) => (no
  ? `In "words", each in full. Where yes: ${pointsSaid(yes)}. `
    + `Where no: ${pointsSaid(no)}.`
  : `In "words", each in full: ${pointsSaid(yes)}.`);
