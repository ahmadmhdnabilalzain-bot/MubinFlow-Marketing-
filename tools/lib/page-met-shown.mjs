// The pictures the repair's question carries: every changed view, as it was
// and is, with what a pointer or an opening newly brings up, and every
// changed picture file, twenty to an ask; each names its page and width.
import crypto from 'node:crypto';
import fs from 'node:fs';

// the pictures one ask carries at most
const MOST = 20;

/** The units filled into asks in order. A unit stays in one ask: a page as
 * it was beside the page as it is, or one picture. */
function packed(units) {
  const asks = [];
  for (const unit of units) {
    const last = asks.at(-1);
    if (last && last.length + unit.length <= MOST) last.push(...unit);
    else asks.push([...unit]);
  }
  return asks.length ? asks : [[]];
}

const picture = (place, shot, beside) => ({ place,
  bytes: fs.readFileSync(shot), beside });

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');

/** Each picture once: one equal byte for byte to an earlier one, and taken
 * beside an equal page at rest, is not sent again; the first names every
 * place it stands. Nothing that differs is ever one. */
function once(units) {
  const had = new Map();
  const kept = units.map((unit) => unit.filter((x) => {
    const key = `${x.place.split(' ')[0]} ${sha(x.bytes)} ${x.beside}`;
    const first = had.get(key);
    first?.also.push(x.place);
    if (!first) had.set(key, Object.assign(x, { also: [] }));
    return !first;
  })).filter((unit) => unit.length);
  return kept.map((unit) => unit.map(({ place, also, bytes }) => ({ bytes,
    name: also.length ? `${place}, also ${also.join(', ')}.png`
      : `${place}.png` })));
}

/** A list of files for each ask; never empty. `views`: the changed and
 * added ones; `files`: the changed picture files. */
export function batchesOf({ was, now, views, files }) {
  const unit = (k) => {
    const rests = [['before', was], ['now', now]]
      .filter(([, at]) => at?.views[k]?.shot)
      .map(([when, at]) => picture(`${when} ${k}`, at.views[k].shot, ''));
    // a state counts as equal only beside the same page at rest
    const beside = rests.map((x) => sha(x.bytes)).join();
    const states = (now.views[k]?.states ?? []).filter((x) => !(was
      ?.views[k]?.states ?? []).some((y) => y.hash === x.hash))
      .map((x) => picture(`now ${k} ${x.name}`, x.shot, beside));
    return [rests, ...states.map((x) => [x])];
  };
  return packed([...once([...new Set(views)].flatMap(unit)),
    ...files.map((f) => [f])]);
}

/** What the reviewer is told of parts the look did not try, their source
 * with them, and of a look a person let go on. */
export function untriedNote(look) {
  const parts = new Map(Object.entries(look.views).flatMap(([k, v]) =>
    (v.untried ?? []).map((u) => [`${k.split('@')[0]}, ${u.tag}\n${u.source}`,
      u.kind])));
  const tried = parts.size ? '\nThe hover and press states of these parts '
    + 'were not tried by the tool; read their source:\n'
    + [...parts].map(([at, kind]) => `--- ${kind} in ${at}`).join('\n') : '';
  return look.note ? `${tried}\nThe tool could not tell the whole page (${
    look.note}); a person told it to go on.` : tried;
}
