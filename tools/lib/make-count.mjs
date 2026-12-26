// The one count of paid makes a piece may have, for every road that buys
// one: the normal two, plus one for each release a person put on a ruling
// against it. A release before the ruling asks for no make, and a ruling
// that lets the work stand buys none. A release read again before any try
// on it, or by two runs, is the same release.
import { isTry } from './talk-held.mjs';

export const releasesOn = (talk) => {
  if (talk?.stands !== false) return 0;
  const ruled = talk.turns.findIndex((x) => x.kind === 'ruling');
  if (ruled < 0) return 0;
  let open = false;
  let n = 0;
  for (const x of talk.turns.slice(ruled + 1)) {
    if (x.released && !open) n += 1;
    open = Boolean(x.released) || (open && !isTry(x));
  }
  return n;
};

export const mostMakes = (talk, normal = 2) => normal + releasesOn(talk);
