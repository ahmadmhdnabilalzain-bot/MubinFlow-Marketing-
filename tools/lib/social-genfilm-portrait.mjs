// The speaker and the guest of a generated film are people like any
// other (4zi): cast, plain views accepted, then a picture of that person
// that the realism judge believes, on every door ('loop' or direct).
import { createHash } from 'node:crypto';
import { pictureModel, peopleShot, personOf } from './people-door.mjs';
import { characterOf, peoplePrompt } from './social-people.mjs';

const DOOR = { personOf, peopleShot, pictureModel };
const SIZE = { width: 1080, height: 1920 };

/** `{ bytes, costUsd }` of one believed picture of one face, or an
 * error: never a stand-in, never a picture without the face. */
export async function judgedPortrait({ look, brief, job, dir, tail = '',
  door = DOOR }) {
  const c = characterOf({ business: brief?.business, order: brief?.order });
  if (!c.ok) throw new Error(c.why);
  // a speaker and a guest are two people: the look is part of who
  const character = { ...c.character, id: `${c.character.id}-${createHash(
    'sha256').update(look).digest('hex').slice(0, 8)}` };
  const p = peoplePrompt({ character, scene: look });
  if (!p.ok) throw new Error(p.why);
  const o = { job, dir, ratio: '9:16', d: {},
    model: door.pictureModel('people', SIZE) };
  await door.personOf(o, character, look);
  const shot = await door.peopleShot(o, { prompt: `${p.prompt}${tail}`,
    character: character.id });
  if (shot.faceless) throw new Error('no picture of this person with a face '
    + 'was believed, so no shot was paid for');
  return { bytes: shot.bytes, costUsd: shot.costUsd ?? 0 };
}
