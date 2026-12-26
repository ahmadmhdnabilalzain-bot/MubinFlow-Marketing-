// Which judge looks at a people or place picture: the loop's own models.
import crypto from 'node:crypto';
import { actionContext, withActions } from './actions.mjs';
import { judgePeople, lookAge, QUESTION } from './people-judge.mjs';
import { seatOf } from './people-take.mjs';

// our own screens are laid on afterwards (4zd)
const BLANK = 'The plain white computer screens are asked for and are no '
  + 'tell: judge everything else.';

/** A picture's talks are named by its place (the order's pieceId, and
 * the caller's own slot under it, `item`), never by its bytes. The bytes
 * are the version: a remake is the same piece's new one. */
const onPiece = (item, bytes, fn) => {
  const name = [actionContext().pieceId, item].filter(Boolean).join('/');
  const version = crypto.createHash('sha256').update(bytes).digest('hex');
  return withActions({ ...(name ? { pieceId: name } : {}),
    pieceVersion: version }, fn);
};

async function modelsOf(o) {
  const { loopConfig, loopModels } = await import('./gen-loop-config.mjs');
  return loopModels(o.d.config ?? loopConfig());
}

export async function judgeOf(o, bytes, more = {}) {
  if (o.d.judge) return o.d.judge(bytes, more);
  const m = await modelsOf(o);
  const question = `${more.question ?? QUESTION}${
    o.d.blankScreens && !more.question ? ` ${BLANK}` : ''}`;
  return onPiece(more.item, bytes, () => judgePeople({ bytes,
    ask: seatOf(o.job, o.d), models: { find: m.draft, judge: m.review },
    ...more, question }));
}

/** The age look at a picture that asked for nobody. */
export async function ageOf(o, bytes) {
  if (o.d.look) return o.d.look(bytes);
  const m = await modelsOf(o);
  return onPiece(undefined, bytes,
    () => lookAge({ bytes, ask: seatOf(o.job, o.d), model: m.draft }));
}
