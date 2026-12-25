// Where each piece of a film's title set sits (LEDGER 5ax): the studio
// mark opens the film, a card sits on the cut into its shot, the hero title
// plays last, or before the closing card. No two pieces overlap.

/** The pieces a `title` asks for, in order of kind. */
export function kitParts(t) {
  const one = (piece, x, more) => ({ piece, words: x.words, sub: x.sub,
    ...more });
  return [
    ...(t.mark ? [one('studio-mark', t.mark)] : []),
    ...(t.cards ?? []).map((c) => one('card', c, { shot: c.shot })),
    one('hero', t),
    ...(t.closing ? [one('closing', t.closing)] : [])];
}

/** The pieces with their start `at`, for shots of `cuts` seconds in a film
 * of `total` (the cuts' sum when not measured). Throws when one has no
 * room. `parts` carry their `seconds`. */
export function kitPlan(parts, cuts, total) {
  const length = total ?? cuts.reduce((a, b) => a + b, 0);
  const startOf = (shot) => cuts.slice(0, shot - 1).reduce((a, b) => a + b, 0);
  const closing = parts.find((p) => p.piece === 'closing');
  const end = closing ? length - closing.seconds : length;
  const at = (p) => {
    if (p.piece === 'studio-mark') return 0;
    if (p.piece === 'closing') return end;
    if (p.piece === 'hero') return end - p.seconds;
    if (p.shot > cuts.length) throw new Error(`a card names shot ${p.shot} `
      + `and the film has ${cuts.length}; nothing was made`);
    return startOf(p.shot);
  };
  const placed = parts.map((p) => ({ ...p, at: at(p) }))
    .sort((a, b) => a.at - b.at);
  placed.forEach((p, i) => {
    const next = placed[i + 1]?.at ?? length;
    if (p.at < -1e-3 || p.at + p.seconds > next + 1e-3) {
      throw new Error(`the ${p.piece} of ${p.seconds} s does not fit the `
        + `film of ${length} s without covering another; nothing was made`);
    }
  });
  return placed;
}
