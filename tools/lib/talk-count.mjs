// Which stand-in calls belong to which turn of a talk, read from the one
// stream collect-talks.mjs writes: calls and talk moves, in order.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sig = (t) => (t.turns ?? []).map((x) => [x.by, x.kind, x.at, x.text]);

/** For each turn of `talk`, the calls it was the next talk to record (a
 * call another talk recorded first is that talk's, counted once); the
 * turns of the opening are null (the step's own). null for the whole talk
 * where its moves are not in the stream. */
export function callsByTurn(events, talk) {
  if (!talk) return null;
  const want = sig(talk);
  const end = events.findIndex((e) => e.id === talk.id
    && same(e.turns, want));
  if (end < 0) return null;
  let open = end;
  while (open >= 0 && !(events[open].open && events[open].id === talk.id
    && same(events[open].turns, want.slice(0, events[open].turns.length)))) {
    open -= 1;
  }
  if (open < 0) return null;
  const out = events[open].turns.map(() => null);
  let calls = [];
  for (const e of events.slice(open + 1, end + 1)) {
    if (e.call) calls.push(e);
    if (e.call) continue;
    if (e.id !== talk.id) calls = [];
    // a move adds one turn; a raise adds none
    if (e.id !== talk.id || e.open || e.turns.length <= out.length) continue;
    out.push(calls);
    calls = [];
  }
  return out;
}

/** The calls of turns `from` to `to`, each with the seat of its turn. */
const slice = (talk, by, from, to) => by.slice(from, to).flatMap((c, i) =>
  (c ?? []).map((x) => ({ ...x, by: talk.turns[from + i].by })));

/** The calls one row adds, by phase. `had` is how many opening turns the
 * step made before there were talks; `all` is asked only where a talk
 * opens although nothing is wrong. */
export function extraCalls(events, got, { had, opensAlways, rounds }) {
  const good = callsByTurn(events, got?.confirmed);
  if (!good) return null;
  const all = opensAlways
    ? slice(got.confirmed, good, good.length - 1) : [];
  if (rounds === 0) return { all, round: [], most: all };
  const far = callsByTurn(events, got?.third);
  if (!far) return null;
  const agains = got.third.turns.map((t, i) => (t.kind === 'again' ? i : -1))
    .filter((i) => i >= 0);
  if (agains.length < 2) return null;
  // one round: what follows the first 'again', up to the next one
  return { all, round: slice(got.third, far, agains[0] + 1, agains[1] + 1),
    most: slice(got.third, far, had) };
}
