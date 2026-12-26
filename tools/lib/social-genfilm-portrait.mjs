// The speaker and the guest of a generated film are people like any
// other (4zi): cast, plain views accepted, then a picture of that person
// that the realism judge believes, on every door ('loop' or direct).
import { REEL } from './social-genfilm-shape.mjs';
import { createHash } from 'node:crypto';
import { pictureModel, peopleShot, personOf } from './people-door.mjs';
import { characterOf, peoplePrompt } from './social-people.mjs';

const DOOR = { personOf, peopleShot, pictureModel };

/** `{ bytes, costUsd }` of one believed picture of one face, or an
 * error: never a stand-in, never a picture without the face. */
export async function judgedPortrait({ look, brief, job, dir, tail = '',
  door = DOOR, shape = REEL, piece }) {
  const c = characterOf({ business: brief?.business, order: brief?.order });
  if (!c.ok) throw new Error(c.why);
  // a speaker and a guest are two people: the look is part of who
  const character = { ...c.character, id: `${c.character.id}-${createHash(
    'sha256').update(look).digest('hex').slice(0, 8)}` };
  const p = peoplePrompt({ character, scene: look });
  if (!p.ok) throw new Error(p.why);
  const o = { job, dir, ratio: shape.aspect, d: {}, model: door
    .pictureModel('people', { width: shape.width, height: shape.height }) };
  await door.personOf(o, character, look);
  const shot = await door.peopleShot(o, { prompt: `${p.prompt}${tail}`,
    character: character.id, piece });
  if (shot.faceless) throw new Error('no picture of this person with a face '
    + 'was believed, so no shot was paid for');
  return { bytes: shot.bytes, costUsd: shot.costUsd ?? 0 };
}
