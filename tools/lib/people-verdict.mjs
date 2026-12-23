// Which judge looks at a people or place picture: the loop's own models.
import { judgePeople, lookAge, QUESTION } from './people-judge.mjs';
import { seatOf } from './people-take.mjs';

// our own screens are laid on afterwards (4zd)
const BLANK = 'The plain white computer screens are asked for and are no '
  + 'tell: judge everything else.';

async function modelsOf(o) {
  const { loopConfig, loopModels } = await import('./gen-loop-config.mjs');
  return loopModels(o.d.config ?? loopConfig());
}

export async function judgeOf(o, bytes, more = {}) {
  if (o.d.judge) return o.d.judge(bytes, more);
  const m = await modelsOf(o);
  const question = `${more.question ?? QUESTION}${
    o.d.blankScreens && !more.question ? ` ${BLANK}` : ''}`;
  return judgePeople({ bytes, ask: seatOf(o.job, o.d),
    models: { find: m.draft, judge: m.review }, ...more, question });
}

/** The age look at a picture that asked for nobody. */
export async function ageOf(o, bytes) {
  if (o.d.look) return o.d.look(bytes);
  const m = await modelsOf(o);
  return lookAge({ bytes, ask: seatOf(o.job, o.d), model: m.draft });
}
