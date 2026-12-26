// Which judge looks at a people or place picture: the loop's own models.
import { createHash } from 'node:crypto';
import { withActions } from './actions.mjs';
import { judgePeople, lookAge, QUESTION } from './people-judge.mjs';
import { seatOf } from './people-take.mjs';

// our own screens are laid on afterwards (4zd)
const BLANK = 'The plain white computer screens are asked for and are no '
  + 'tell: judge everything else.';

// each picture is a piece of its own for its seat's talks
const onPicture = (bytes, fn) => withActions({ pieceId:
  `picture-${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}` },
fn);

async function modelsOf(o) {
  const { loopConfig, loopModels } = await import('./gen-loop-config.mjs');
  return loopModels(o.d.config ?? loopConfig());
}

export async function judgeOf(o, bytes, more = {}) {
  if (o.d.judge) return o.d.judge(bytes, more);
  const m = await modelsOf(o);
  const question = `${more.question ?? QUESTION}${
    o.d.blankScreens && !more.question ? ` ${BLANK}` : ''}`;
  return onPicture(bytes, () => judgePeople({ bytes, ask: seatOf(o.job, o.d),
    models: { find: m.draft, judge: m.review }, ...more, question }));
}

/** The age look at a picture that asked for nobody. */
export async function ageOf(o, bytes) {
  if (o.d.look) return o.d.look(bytes);
  const m = await modelsOf(o);
  return onPicture(bytes,
    () => lookAge({ bytes, ask: seatOf(o.job, o.d), model: m.draft }));
}
