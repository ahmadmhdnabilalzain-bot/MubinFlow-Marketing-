// For stand-in seats: the whole message a road asks for, built from the
// short words a test cares about.
import { CONTENT, pointsOf } from './talk-content.mjs';

const fill = (points, words) => Object.fromEntries(points.map((p) =>
  [p.id, p.as ? 'None: every point is met.' : `${words} (${p.id})`]));

const whole = (kind, words) => {
  const { each } = CONTENT.kinds[kind];
  return { ...fill(pointsOf(kind), words),
    ...each && { [each.field]: [fill(each.points, words)] } };
};

/** The kinds `task` asks for, or an empty list where it asks for none. */
export const kindsAsked = (task) => Object.entries(CONTENT.kinds)
  .filter(([, k]) => task.includes(`JSON object only: ${k.is}, each`))
  .map(([id]) => id);

export const kindAsked = (task) => kindsAsked(task)[0];

/** A whole reply to `task` with the flags of `flag` and `words` in it. */
export function inFull(task, flag, words) {
  const pick = (field, value) => new RegExp(
    `Where "${field}" is ${value}:\\nReply with one JSON object only: `
    + '([^\\n]*), each').exec(task)?.[1];
  const [field] = Object.keys(flag);
  const is = field && pick(field, flag[field]);
  const kind = Object.entries(CONTENT.kinds).find(([, k]) => k.is === is)
    ?.[0] ?? kindAsked(task);
  return JSON.stringify({ ...whole(kind, words), ...flag });
}

const read = (text) => {
  try { return JSON.parse(/\{[\s\S]*\}/.exec(text)[0]); } catch {
    return {};
  }
};

/** What the task hands the seat to write out: its faults, or the reasons
 * of a new make. */
const carried = (task) => /--- your faults ---\n([^\n]+)/.exec(task)?.[1]
  ?? /Show the judge the work\.\n([^\n]+)/.exec(task)?.[1];

/** A stand-in's short `text` written out whole where `task` asks for a
 * whole message; its own yes or no is kept. Silence stays silence, and a
 * reply without the yes or no asked stays as it is. */
export function wholeTo(task = '', text) {
  if (!kindAsked(String(task)) || !String(text ?? '').trim()) return text;
  const own = read(text);
  const field = /Put "(\w+)" in the same object/.exec(task)?.[1];
  const value = field === 'clear' ? true
    : field === 'kind' ? 'disagree' : own[field];
  const silent = field && 'words' in own && !String(own.words).trim();
  if (silent || (field && value === undefined)) return text;
  return inFull(task, field ? { [field]: value } : {},
    carried(String(task)) ?? (own.words || String(text)));
}
