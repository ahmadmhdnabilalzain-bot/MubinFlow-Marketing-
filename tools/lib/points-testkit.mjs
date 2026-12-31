// A stand-in seat gives the points its ask wants, as a real seat does: every
// point of every kind, so one object serves whichever turn is made.
import { CONTENT } from './talk-content.mjs';

const said = (id) => `the second panel of version 2 (${id})`;
const entry = (points) => [Object.fromEntries(points
  .map((p) => [p.id, said(p.id)]))];

export const ALL_POINTS = Object.fromEntries([
  ...[...CONTENT.every, ...Object.values(CONTENT.kinds)
    .flatMap((k) => k.points)].map((p) => [p.id, p.as
    ? entry(CONTENT.kinds[p.as].each.points) : said(p.id)]),
  ...Object.values(CONTENT.kinds).flatMap((k) => (k.each
    ? [[k.each.field, entry(k.each.points)]] : [])),
]);

const verdicts = (v) => {
  if (!v || typeof v !== 'object') return [];
  return ['settled', 'confirmed', 'stands'].some((f) => typeof v[f]
    === 'boolean') ? [v] : Object.values(v).flatMap(verdicts);
};

/** `task` without the ask for points the door put after it, for a
 * stand-in that knows an ask by its last lines. */
export const bare = (task) => String(task)
  .split(/\n(?=Add a field named |End with one last line, after)/)[0];

/** `reply` with the points `task` asks for, else as it is. */
export function pointedReply(task, reply) {
  if (String(task).includes('End with one last line, after all else')) {
    return `${reply}\nPOINTS: ${JSON.stringify(ALL_POINTS)}`;
  }
  const name = /Add a field named (\w+) to the JSON/.exec(String(task))?.[1];
  if (!name) return reply;
  let value;
  try { value = JSON.parse(reply); } catch { return reply; }
  const found = verdicts(value);
  for (const v of found.length ? found : [value]) v[name] = ALL_POINTS;
  return JSON.stringify(value);
}
