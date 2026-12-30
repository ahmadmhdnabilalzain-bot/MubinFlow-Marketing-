// For the cases that need a finished set: the order's own seams, where
// the set asked for whole then has each video's script approved as it
// stands and the video made from it, as a real order does.
import { socialSeams as real } from './social-order-seams.mjs';
import { noTry } from './seat-silence.mjs';

export function approving(seams) {
  return { ...seams, async makeSet(c, o, ...ask) {
    const set = await seams.makeSet(c, o, ...ask);
    if (!set.ok) return set;
    try {
      const pieces = await Promise.all(set.pieces.map((p) => (p.script
        ? seams.makeVideo(c, o, p, p.script) : p)));
      return { ...set, pieces };
    } catch (e) {
      if (noTry(e)) throw e;
      return { ok: false, message: String(e.message) };
    }
  } };
}

export const socialSeams = (options) => approving(real(options));
