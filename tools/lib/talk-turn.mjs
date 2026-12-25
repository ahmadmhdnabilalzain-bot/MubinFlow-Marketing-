// The one door every talk's turn passes (org/talk-content.json). While a
// move is asked for, the model door adds the labelled lines its words must
// carry; the talk refuses a reply that lacks one and asks again, naming it.
import { AsyncLocalStorage } from 'node:async_hooks';
import { CONTENT, lineHoles, linesAsk } from './talk-content.mjs';

const store = new AsyncLocalStorage();
const lacking = new Map();

/** The lines `said`'s words lack for `move`; [] where whole, or where it
 * gives no yes or no (the talk reads that itself). */
export function moveHoles(move, said) {
  const { field, of } = CONTENT.moves[move];
  if (typeof said?.[field] !== 'boolean') return [];
  return lineHoles(of[String(said[field])], said.words);
}

/** What the ask of `move` says of its words. */
export function moveAsk(move) {
  const { field, of } = CONTENT.moves[move];
  const kinds = Object.entries(of);
  const same = kinds.every(([, kind]) => kind === kinds[0][1]);
  return same ? linesAsk(kinds[0][1]) : kinds.map(([value, kind]) =>
    `Where "${field}" is ${value}:\n${linesAsk(kind)}`).join('\n\n');
}

/** `run()` with the lines of `move` asked of every call in it. */
export const asTurn = (move, holes, run) => store.run({ move, holes }, run);

/** `task` as it goes out while a move is asked for. */
export function turnTask(task) {
  const now = store.getStore();
  return now ? [task, moveAsk(now.move), ...now.holes].join('\n\n') : task;
}

/** The turn of `move` on talk `t`: `ask(run)` asks for it, `lacks(said)`
 * is true where it must be asked again. A channel not yet behind the door
 * is asked and read as before. */
export function turnOf(t, move) {
  if (!CONTENT.doors.includes(t.channel)) {
    return { open: false, ask: (run) => run(), lacks: () => false };
  }
  const key = `${t.id}|${move}`;
  return { open: true,
    ask: (run) => asTurn(move, lacking.get(key) ?? [], run),
    lacks(said) {
      const holes = moveHoles(move, said);
      lacking.set(key, holes);
      return holes.length > 0;
    } };
}
