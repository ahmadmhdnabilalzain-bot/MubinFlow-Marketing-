// What a message between agents must hold. The kinds and their points are
// data (org/talk-content.json); the ask, the shape and the door read them
// there. Nothing is counted, cut or summed up: a point is there or not.
import fs from 'node:fs';
import { ASKINGS } from './talk-ruling.mjs';

const DATA = new URL('../../org/talk-content.json', import.meta.url);

export const CONTENT = JSON.parse(fs.readFileSync(DATA, 'utf8'));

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

const bare = (v) => v.trim().toLowerCase().replace(/[.!]+$/, '');
const said = (v) => typeof v === 'string'
  && !CONTENT.empty.words.includes(bare(v));
const refusal = (kind, p) => CONTENT.refusal
  .replace('{kind}', kindOf(kind).is.replace(/^./, (c) => c.toUpperCase()))
  .replace('{holds}', p.holds);

const parsed = (reply) => {
  if (typeof reply !== 'string') return reply;
  try { return JSON.parse(/\{[\s\S]*\}/.exec(reply)[0]); } catch {
    return {};
  }
};

/** The holes of the list `v`, whose entries are `kind`'s; an empty or
 * missing list is one hole. */
function entryHoles(kind, v, none) {
  if (!Array.isArray(v) || !v.length) return [refusal(kind, none)];
  return v.flatMap((entry, i) => entryPoints(kind)
    .filter((p) => !said(entry?.[p.id]))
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
    return said(m[p.id]) ? [] : [refusal(kind, p)];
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
