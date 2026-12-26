// The mix that is sold, held where the words are written (LEDGER 5dj,
// 4wn): the month matches its slots one by one before anything is
// pictured or filmed, and a redone piece keeps its form. The form is
// read from what a piece holds, never from a `form` label.
import { isFilm } from './social-film.mjs';

const ROUNDS = 3;
const NEEDS = { static: 'a post, with no slides, motion or film',
  carousel: 'a carousel with its design.slides',
  motion: 'a reel with `motion` and no `film`',
  cinematic: 'a reel with a generated `film` and no `motion`' };

/** 'static' | 'carousel' | 'motion' | 'cinematic', or null when what
 * the piece holds is none of them. */
export function formHeld(w) {
  const slides = Boolean(w?.design?.slides?.length);
  const motion = w?.motion !== undefined, film = w?.film !== undefined;
  if (w?.kind === 'post') {
    return slides || motion || film ? null : 'static';
  }
  if (w?.kind === 'carousel') {
    return slides && !motion && !film ? 'carousel' : null;
  }
  if (!isFilm(w ?? {}) || motion === film) return null;
  return film ? 'cinematic' : 'motion';
}

const holds = (w) => formHeld(w) ? `a ${formHeld(w)}`
  : `a ${w?.kind ?? 'piece'} that is no whole form`;

/** Where the month handed in does not match the forms asked. */
export function formFaults(ws, want) {
  if (ws.length !== want.length) {
    return [`${want.length} pieces asked, ${ws.length} handed in`];
  }
  return want.flatMap((f, i) => formHeld(ws[i]) === f ? []
    : [`piece ${i + 1} is asked as a ${f} (${NEEDS[f]}) and holds ${
      holds(ws[i])}`]);
}

const held = (why) => new Error(`the order is held for our team: ${why}`);

/** `write(facts)`, the facts of each mismatch handed back to the writer,
 * until the month matches `want`; else the order is held. */
export async function writtenToSlots(write, want) {
  let facts = [];
  for (let round = 1; ; round++) {
    const ws = await write(facts);
    const faults = formFaults(ws, want);
    if (!faults.length) return ws;
    if (round === ROUNDS) throw held(`the month is not the mix that is `
      + `sold: ${faults.join('; ')}`);
    facts = ['Your month did not match what is asked. Write it again, '
      + `with every piece in its form: ${faults.join('; ')}.`];
  }
}

/** The writer's repair and revise, each answer in the form given. */
export function keepsForm(agents) {
  const same = (name) => async (brief, given, ...rest) => {
    const was = formHeld(given);
    for (let round = 1; ; round++) {
      const got = await agents[name](brief, given, ...rest);
      if (!was || formHeld(got) === was) return got;
      if (round === ROUNDS) throw held(`the piece for ${given.day} was a `
        + `${was} and came back as ${holds(got)}`);
    }
  };
  return { ...agents,
    ...(agents.repair ? { repair: same('repair') } : {}),
    ...(agents.revise ? { revise: same('revise') } : {}) };
}
