// The takes of a social order's leading picture (LEDGER 5ck): one loop
// for each idea of the direction, then the judge sees them beside the
// studies. Clean but ordinary is refused, with what to change.
import { actionContext } from './actions.mjs';
import { judgeTakes } from './picture-takes-judge.mjs';
import { chainText, readChain } from './piece-chain.mjs';

/** `prompt` with the filed chain of the piece being made, once (5cm). */
export function withFiledChain(prompt, dir) {
  const piece = actionContext().pieceId;
  const chain = piece && dir ? readChain(dir, piece) : null;
  if (!chain) return prompt;
  const text = chainText(chain);
  return prompt.includes(text) ? prompt : `${prompt}\n\n${text}`;
}

/** `loop(direction, take)` makes one take. Returns { r }, the take that
 * passed (or the one held by 4ts, unjudged), or { why }. */
export async function judgedTakes({ loop, direction, ask, about }) {
  const made = [];
  for (let n = 0; n < Math.min(direction.takes.length, 2); n += 1) {
    const r = await loop(direction, n);
    if (r.held) return { r };
    made.push({ id: `take-${n + 1}`, idea: direction.takes[n].idea,
      name: `take-${n + 1}.png`, bytes: r.content, r });
  }
  const { passed, refused } = await judgeTakes({ direction, takes: made,
    ask, about });
  const best = made.find((t) => passed.includes(t.id));
  if (!best) {
    return { why: `no take stands beside the studies (5ck): ${refused
      .map((t) => `${t.id}: ${t.change}`).join('; ')}` };
  }
  const costUsd = made.reduce((n, t) => n + (t.r.costUsd ?? 0), 0);
  return { r: { ...best.r, costUsd } };
}
