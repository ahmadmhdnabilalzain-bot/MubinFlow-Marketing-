// Which stand-in calls belong to which turn of a talk, read from the one
// stream collect-talks.mjs writes: calls and talk moves, in order.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sig = (t) => (t.turns ?? []).map((x) => [x.by, x.kind, x.at, x.text]);

/** For each turn of `talk`, the calls answered since this talk's move
 * before it; the turns of the opening are null (the step's own). null
 * for the whole talk where its moves are not in the stream. */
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
  let calls = 0;
  for (const e of events.slice(open + 1, end + 1)) {
    if (e.call) calls += 1;
    if (e.id !== talk.id || e.open) continue;
    // a move adds one turn; a raise adds none
    if (e.turns.length > out.length) {
      out.push(calls);
      calls = 0;
    }
  }
  return out;
}

const sum = (xs) => xs.reduce((a, x) => a + (x ?? 0), 0);

/** The extra calls of one row. `had` is how many opening turns the step
 * made before there were talks; `all` is asked only where a talk opens
 * although nothing is wrong. */
export function extraCalls(events, got, { had, opensAlways, rounds }) {
  const good = callsByTurn(events, got?.confirmed);
  if (!good) return null;
  const all = opensAlways ? good.at(-1) : 0;
  if (rounds === 0) return { all, round: 0, most: all, bare: [] };
  const far = callsByTurn(events, got?.third);
  if (!far) return null;
  const agains = got.third.turns.map((t, i) => (t.kind === 'again' ? i : -1))
    .filter((i) => i >= 0);
  // one round: what follows the first 'again', up to the next one
  const round = agains.length > 1
    ? sum(far.slice(agains[0] + 1, agains[1] + 1)) : null;
  const bare = [...new Set(got.third.turns.map((t, i) => (i >= had
    && far[i] === 0 ? t.kind : null)).filter(Boolean))];
  return { all, round, most: sum(far.slice(had)), bare };
}
