// The takes of a social order's leading picture (LEDGER 5ck): one loop
// for each idea of the direction, then the judge sees them beside the
// studies. Clean but ordinary is refused, with what to change.
import { judgeTakes } from './picture-takes-judge.mjs';

/** `loop(direction, take)` makes one take. Returns { r }, the take that
 * passed (or the one held by 4ts, unjudged), or { why }. */
export async function judgedTakes({ loop, direction, ask }) {
  const made = [];
  for (let n = 0; n < Math.min(direction.takes.length, 2); n += 1) {
    const r = await loop(direction, n);
    if (r.held) return { r };
    made.push({ id: `take-${n + 1}`, idea: direction.takes[n].idea,
      name: `take-${n + 1}.png`, bytes: r.content, r });
  }
  const { passed, refused } = await judgeTakes({ direction, takes: made,
    ask });
  const best = made.find((t) => passed.includes(t.id));
  if (!best) {
    return { why: `no take stands beside the studies (5ck): ${refused
      .map((t) => `${t.id}: ${t.change}`).join('; ')}` };
  }
  const costUsd = made.reduce((n, t) => n + (t.r.costUsd ?? 0), 0);
  return { r: { ...best.r, costUsd } };
}
