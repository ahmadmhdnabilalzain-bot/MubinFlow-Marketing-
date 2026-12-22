// A frame that shows somebody who is not the order's own person (LEDGER
// 4zi): a customer at home, say. They are cast, seen and accepted by the
// same procedure as anyone, then put in their scene.
import { characterOf } from './social-people.mjs';
import { agesIn } from './people-age.mjs';

/** The invented person of one such frame: their own, never the order's. */
export function ownCharacter(s, { business, order }, frame) {
  const c = characterOf({ business, order: `${order}-frame-${frame}`,
    dress: s.dress ?? 'smart-modest' });
  if (!c.ok) throw new Error(c.why);
  const [age] = agesIn(s.own);
  return age === undefined ? c.character : { ...c.character, age,
    sheet: c.character.sheet.replace(/in their [a-z -]+ies, /,
      `aged ${age}, `) };
}

/** { slide index: take } for every slide with `own`. `doorFor(character)`
 * is the people door; `keep` returns a take already paid for. */
export async function ownScenes({ w, who, doorFor, keep, pin }) {
  const out = {};
  for (const [i, s] of (w.design?.slides ?? []).entries()) {
    if (!s.own) continue;
    const character = ownCharacter(s, who, i + 2);
    const door = doorFor(character);
    const take = (words = '', n = 0) => keep(`scene-${i + 2}`,
      `own ${character.id} ${s.own}${words}${n ? ` take ${n}` : ''}`,
      async () => {
        await door.person(character, s.own);
        const r = await door.edit({ prompt: `${s.own}${words}`,
          ratio: '4:5', refs: [] });
        return { bytes: r.bytes, standIn: false };
      });
    out[i] = s.monitors ? await pin(s.monitors, take) : await take();
  }
  return out;
}
