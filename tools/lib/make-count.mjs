// The one count of paid makes a piece may have, for every road that buys
// one: the normal two, plus one for each distinct release of a ruling
// against it, counted over all the piece's talks as the makes are. A
// release before the first ruling asks for no make, one on a talk ruled to
// stand buys none, and a release read again before any try is the same one.
// Previews keep their own count (paid-pictures.mjs), on purpose.
import { isTry } from './talk-held.mjs';

/** The turns from the first ruling against the piece on, talk by talk. */
function since(talks) {
  const list = [talks ?? []].flat();
  const at = list.findIndex((t) => t.stands === false);
  if (at < 0) return [];
  const ruled = list[at].turns.findIndex((x) => x.kind === 'ruling');
  return [list[at].turns.slice(ruled + 1), ...list.slice(at + 1)
    .filter((t) => t.stands !== true).map((t) => t.turns)].flat();
}

/** `talks`: the piece's talks in the order they were opened, or one. */
export function releasesOn(talks) {
  let open = false;
  let file = false;
  let n = 0;
  for (const x of since(talks)) {
    // a release of a hold on a changed file only has it looked at again
    file = x.changed ? true : file;
    if (x.released && !open && !file) n += 1;
    open = Boolean(x.released) || (open && !isTry(x));
    file = file && !x.released;
  }
  return n;
}

export const mostMakes = (talks, normal = 2) => normal + releasesOn(talks);
