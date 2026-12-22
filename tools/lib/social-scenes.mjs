// The scenes of a carousel (LEDGER 4zb): the slides that carry their own
// `picture` are made from the cover's picture through the `/edit`
// function of Nano Banana 3, so the same person, place and light hold
// from slide to slide. A made scene is kept, so a retry never pays twice.
import path from 'node:path';
import { TAIL } from './social-pictures.mjs';
import { characterOf, peoplePrompt } from './social-people.mjs';
import { agesIn } from './people-age.mjs';

const KEEP = 'Keep the world of the reference picture: the same place, '
  + 'materials, colours, light and lens, and every object that appears '
  + 'in both looks the same. This is the next moment of the same story, '
  + 'seen from a new angle or distance, never the same frame again. Each '
  + 'person and each object is there once, never twice, in the same '
  + 'place against its surroundings, with the same marks, damage and '
  + 'wear; nothing new appears that the scene does not name: ';

// where the words and the wordmark will stand: a head under a headline
// is lost, and no crop can bring it back
const ROOM = ' Composition: upright 4:5. The upper two fifths of the frame '
  + 'are calm, even background (sky, wall, shade) with no head, hand or '
  + 'object in them; every person and object stands whole in the lower '
  + 'three fifths, heads included, never cut by the frame at the neck. '
  + 'The bottom edge is plain ground.';

/** The invented person of this order, or null when none is shown. */
export function personOf(w, { business, order }) {
  if (!w.design?.people) return null;
  const c = characterOf({ business, order, dress: w.design.people.dress });
  if (!c.ok) throw new Error(c.why);
  // an age the written scene states is the person's age, said once
  const [age] = agesIn(String(w.picture ?? ''));
  return age === undefined ? c.character : { ...c.character, age,
    sheet: c.character.sheet.replace(/in their [a-z -]+ies, /,
      `aged ${age}, `) };
}

/** The prompt of the cover (`frame` 0) or of a later scene. */
export function scenePrompt(asked, frame, character) {
  const scene = `${asked.trim()}${ROOM}`;
  if (!character) return `${frame ? KEEP : ''}${scene}${
    frame ? TAIL : ''}`;
  const p = peoplePrompt({ character, frame, scene:
    `${frame ? KEEP : ''}${scene}` });
  if (!p.ok) throw new Error(p.why);
  return p.prompt;
}

/** The slides' own pictures: { slide index: { bytes } }, made side by
 * side. `edit({ prompt, ratio, refs })` is the picture maker's door;
 * `keep(name, key, make)` returns a picture already paid for. */
export async function sceneSet({ w, cover, who, edit, keep, ratio = '4:5',
  pin }) {
  const asked = (w.design?.slides ?? []).map((s, i) => [i, s.picture])
    .filter(([, scene]) => scene?.trim());
  if (!asked.length) return {};
  const character = personOf(w, who);
  const made = await Promise.all(asked.map(async ([i, scene]) => {
    const prompt = scenePrompt(scene, i + 1, character);
    const take = (words = '', n = 0) => keep(`scene-${i + 2}`,
      `${w.picture} ${prompt}${words && ' monitors'}${n ? ` take ${n}` : ''}`,
      () => edit({ prompt: `${prompt}${words}`, ratio,
        blankScreens: !!words,
        refs: [{ label: 'cover', bytes: cover }] }));
    // a slide whose monitors are planned has their screens pinned
    const monitors = w.design.slides[i].monitors;
    const r = await (monitors && pin ? pin(monitors, take) : take());
    return [i, r];
  }));
  return Object.fromEntries(made);
}

/** A slide of type alone stays in the world of the story: it stands on
 * the cover's ground, never on a pale card after dark scenes. */
export function inStory(doc) {
  // a malformed document is left for the check to name
  if (!Array.isArray(doc?.frames) || !doc.frames.every(Boolean)) return doc;
  const [cover, ...later] = doc.frames;
  if (cover?.picture?.source !== 'photo') return doc;
  const tone = ({ tone, ...l }) => ['light', 'dark'].includes(tone) ? l
    : { ...l, ...(tone ? { tone } : {}) };
  return { ...doc, frames: [cover, ...later.map((f) => f.picture
    || f.ground === cover.ground || !f.text?.stack ? f
    : { ...f, ground: cover.ground,
      text: { ...f.text, stack: f.text.stack.map(tone) } })] };
}

/** Where a piece's scene is written for the renderer. */
export const sceneFile = (dir, id, i) => path.join(dir,
  `${id}-scene-${i + 2}.png`);
