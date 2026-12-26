// A frame that shows somebody who is not the order's own person (LEDGER
// 4zi): a customer at home, say. They are cast, seen and accepted by the
// same procedure as anyone, then put in their scene.
import { createRequire } from 'node:module';
import { characterOf } from './social-people.mjs';
import { adultShot } from './adult-shot.mjs';
import { doorsOf } from './social-scenes.mjs';

const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');

/** The invented person of one such frame: their own, never the order's.
 * Who they are is cast from written fields, never read off the scene. */
export function ownCharacter(s, { business, order }, frame) {
  const c = characterOf({ business, order: `${order}-frame-${frame}`,
    dress: s.people?.dress ?? s.dress ?? 'smart-modest' });
  if (!c.ok) throw new Error(c.why);
  return c.character;
}

/** One take of the frame; refused for age, it goes round (adult-shot). */
const ownShot = ({ s, base, door, doors, words, piece }) => adultShot({
  ...doors,
  scene: s.own, people: true, shot: async (scene, people) => {
    const person = people ? await door.person(base, scene, s.people) : null;
    const r = await door.edit({ prompt: `${scene}${words}`, ratio: '4:5',
      refs: [], scene, people, character: person?.id, piece });
    return { bytes: r.bytes, standIn: false };
  } });

/** { slide index: take } for every slide with `own`. `doorFor(character)`
 * is the people door; `keep` returns a take already paid for. */
export async function ownScenes({ w, who, doorFor, keep, pin, see, piece,
  doors = doorsOf({}) }) {
  const out = {};
  for (const [i, s] of (w.design?.slides ?? []).entries()) {
    if (!s.own) continue;
    const base = ownCharacter(s, who, i + 2);
    const door = doorFor(base);
    const shot = (words = '', n = 0) => keep(`scene-${i + 2}`,
      `own ${base.id} ${s.own}${words}${n ? ` take ${n}` : ''}`,
      () => ownShot({ s, base, door, doors, words,
        piece: `${piece} slide-${i + 2}` }));
    // the take as paid for is kept; the closing in is redone from it
    const take = async (words, n) => {
      const r = await shot(words, n);
      if (!s.monitors) return r;
      // the seat that looks for screens says where the phone is
      const [box] = (await see?.(r.bytes, 1, true))?.boxes ?? [];
      return { ...r, bytes: await closeIn(r.bytes, box) };
    };
    out[i] = s.monitors ? await pin(s.monitors, take) : await take();
  }
  return out;
}

const PHONE_SHARE = 0.31, AT = 0.62, LIFT = 1.08;

/** Closes in on the phone of a take until its screen can be read, and
 * lifts the shade a little so the frame is not black at a thumbnail.
 * `box`: where the screen is, as fractions of the picture. */
export async function closeIn(bytes, box) {
  const { width, height } = await sharp(bytes).metadata();
  // the shade is raised, the highlights kept
  const lifted = (s) => s.linear(0.93, 22).modulate({ brightness: LIFT })
    .png().toBuffer();
  if (!box) return lifted(sharp(bytes));
  const part = Math.min(1, Math.max(0.4, box.w / PHONE_SHARE));
  const [w, h] = [Math.floor(part * width), Math.floor(part * height)];
  const at = (mid, size, max, where) => Math.max(0,
    Math.min(max - size, Math.round(mid * max - size * where)));
  return lifted(sharp(bytes).extract({
    left: at(box.x + box.w / 2, w, width, 0.6),
    top: at(box.y + box.h / 2, h, height, AT), width: w, height: h })
    .resize(width, height));
}
