// The one count of paid makes a piece may have, for every road that buys
// one: the normal two, plus one for each release a person put on a ruling
// against it. A release before the ruling asks for no make, and a ruling
// that lets the work stand buys none. A release read again, or by two
// runs, is still one turn on the talk.
export const releasesOn = (talk) => {
  if (talk?.stands !== false) return 0;
  const ruled = talk.turns.findLastIndex((x) => x.kind === 'ruling');
  return talk.turns.slice(ruled + 1).filter((x) => x.released).length;
};

export const mostMakes = (talk, normal = 2) => normal + releasesOn(talk);
