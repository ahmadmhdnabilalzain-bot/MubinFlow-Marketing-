// The points a stand-in seat gives beside its words, every one of them,
// read from the list itself (org/talk-content.json) so a new point needs
// no test changed.
import { CONTENT as list } from './talk-content.mjs';

const one = (p) => [p.id, p.as
  ? 'None: nothing on the piece changes here.'
  : `The ${p.id} of this matter, stated whole.`];
const all = (points) => Object.fromEntries(points.map(one));

/** A whole message of `kind`. */
export function pointsFor(kind) {
  const k = list.kinds[kind];
  return { ...all([...list.every, ...k.points]),
    ...(k.each ? { [k.each.field]: [all(k.each.points)] } : {}) };
}

/** `reply` with the points its move asks for; as it is where it says
 * neither yes nor no. */
export function pointed(move, reply) {
  // a ruling in a string carries no flag: the object the channel gives
  if (move === 'ruling' && typeof reply === 'string') {
    return { stands: null, words: reply, points: pointsFor('decision') };
  }
  const { field, of } = list.moves[move];
  // the intake ruler names its flag `enough`
  const flag = reply?.[field] ?? reply?.enough;
  return typeof flag === 'boolean'
    ? { ...reply, points: pointsFor(of[`${flag}`]) } : reply;
}

/** Stand-in seats of a talk, each reply with its points. */
export const pointedSeats = (seats) => ({ ...seats,
  ...(seats.rule ? { rule: async (...a) =>
    pointed('ruling', await seats.rule(...a)) } : {}),
  ...(seats.have ? { have: async (...a) =>
    pointed('receipt', await seats.have(...a)) } : {}),
  ...(seats.word ? { word: async (...a) =>
    pointed('receipt', await seats.word(...a)) } : {}),
  ...(seats.takeBack ? { takeBack: async (...a) =>
    withAll(await seats.takeBack(...a)) } : {}) });

/** A take-back answer with its points, object or JSON text. */
function withAll(reply) {
  if (typeof reply !== 'string') {
    return reply && { ...reply, points: reply.points ?? ALL_POINTS };
  }
  try {
    return JSON.stringify(withAll(JSON.parse(reply)));
  } catch {
    return reply;
  }
}

/** The last line of a seat's reply where it is not JSON. */
export const pointsLine = (kind) =>
  `POINTS: ${JSON.stringify(pointsFor(kind))}`;

/** A seat's reply text with the points of its move: a ruling in JSON, or
 * a "CONFIRMED:" answer in lines. Any other reply as it is. */
export function pointedText(text) {
  const have = /^CONFIRMED\s*:\s*(yes|no)/imu.exec(text)?.[1];
  if (have) {
    const kind = have.toLowerCase() === 'yes' ? 'answer' : 'question';
    return `${text}\n${pointsLine(kind)}`;
  }
  try {
    const got = JSON.parse(text);
    if (typeof got?.takeBack === 'boolean') return withAll(text);
    const move = typeof got?.stands === 'boolean' ? 'ruling'
      : typeof got?.confirmed === 'boolean' ? 'receipt' : null;
    return move ? JSON.stringify(pointed(move, got)) : text;
  } catch {
    return text;
  }
}

/** A stand-in yes-or-no reader that is also asked for a talk's ruling
 * or receipt: its points come with the reading. */
export const pointedRead = (read) => async (q) => {
  const r = await read(q);
  if (q.question.includes('take your ruling back')) {
    return { ...r, points: ALL_POINTS };
  }
  const move = /^(May the ad|You are the manager above)/u
    .test(q.question) ? 'ruling'
    : q.question.startsWith('The manager has ruled') ? 'receipt' : null;
  return move ? { ...r, points:
    pointsFor(list.moves[move].of[`${r.verdict === 'clear'}`]) } : r;
};

/** A stand-in click-cap seat with the points of what it was asked. */
export const pointedCap = (seat) => async (c, o, a) => {
  const move = { stands: 'ruling', confirmed: 'receipt' }[a.flag];
  const r = await seat(c, o, a);
  if (a.flag === 'takeBack') return { ...r, points: ALL_POINTS };
  return move && typeof r.yes === 'boolean' ? { ...r,
    points: pointsFor(list.moves[move].of[`${r.yes}`]) } : r;
};

// The same for a tools seat, whose ask names the field it wants: every
// point of every kind, so one object serves whichever turn is made.
// the lists go last: a list satisfies a point that "None: " also would
const kinds = Object.entries(list.kinds);
export const ALL_POINTS = Object.assign({},
  ...kinds.map(([k]) => pointsFor(k)),
  ...kinds.filter(([, k]) => k.each)
    .map(([, k]) => ({ [k.each.field]: [all(k.each.points)] })));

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
