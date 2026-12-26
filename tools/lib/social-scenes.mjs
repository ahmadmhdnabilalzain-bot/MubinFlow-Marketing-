// The scenes of a carousel (LEDGER 4zb): the slides that carry their own
// `picture` are made from the cover's picture through the `/edit`
// function of Nano Banana 3, so the same person, place and light hold
// from slide to slide. A made scene is kept, so a retry never pays twice.
import path from 'node:path';
import { TAIL } from './social-pictures.mjs';
import { characterOf, peoplePrompt } from './social-people.mjs';
import { adultShot, wordsRead } from './adult-shot.mjs';
import { atPlace } from './talk-piece.mjs';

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

/** The invented person of this order, or null when none is shown. Who
 * they are is cast from the written fields (cast-of.mjs). */
export function personOf(w, { business, order }) {
  if (!w.design?.people) return null;
  const c = characterOf({ business, order, dress: w.design.people.dress });
  if (!c.ok) throw new Error(c.why);
  return c.character;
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

const PLACE_ONLY = ' Take only the place, light and colours from the '
  + 'picture of the first frame: nobody in it appears here.';

/** What a test's stand-in door leaves out: words alone, no seat. */
export const doorsOf = (door, dir) => ({ dir, read: door.read ?? wordsRead,
  rewrite: door.rewrite, cast: door.cast ?? ((who) => who) });

/** Who one slide shows, and its prompt: the slide's own written person,
 * else the order's, asked of the seat for this scene. */
async function slidePrompt({ words, i, slide, people, base, main, doors }) {
  const character = people ? await doors.cast(base, { scene: words,
    fields: slide.people, context: await main() }) : null;
  const same = !character || character.id === (await main())?.id;
  const prompt = character && !same
    ? `${scenePrompt(words, 0, character)}${PLACE_ONLY}`
    : `${scenePrompt(words, i + 1, character)}${
      base && !character ? PLACE_ONLY : ''}`;
  return { prompt, character };
}

/** The order's usual person, cast once, when the cover shows them. */
function mainOf(w, base, doors) {
  let held;
  return () => {
    held ??= (async () => base && (await doors.read(w.picture)).people
      ? doors.cast(base, { scene: w.picture, fields: w.design.people })
      : null)();
    return held.catch((e) => { if (e.underAge) return null; throw e; });
  };
}

/** The slides' own pictures: { slide index: { bytes } }, made side by
 * side. `edit({ prompt, ratio, refs, scene, character, people })` is the
 * picture maker's door; `keep(name, key, make)` returns a picture already
 * paid for; `doors` are `doorsOf` it. A slide with nobody goes the place
 * way, and one refused for age goes round (adult-shot.mjs). */
export async function sceneSet({ w, cover, who, edit, keep, ratio = '4:5',
  pin, piece, doors = doorsOf({}) }) {
  const asked = (w.design?.slides ?? []).map((s, i) => [i, s.picture])
    .filter(([, scene]) => scene?.trim());
  if (!asked.length) return {};
  const base = personOf(w, who);
  const main = mainOf(w, base, doors);
  // each slide is its own piece for the talks of its judges
  const made = await Promise.all(asked.map(([i, scene]) => atPlace(
    `scene-${i + 2}`, async () => {
    const slide = w.design.slides[i];
    const shot = async (words, people) => {
      const p = await slidePrompt({ words, i, slide, people, base, main,
        doors });
      const take = (more = '', n = 0) => keep(`scene-${i + 2}`,
        `${w.picture} ${p.prompt}${more && ' monitors'}${
          n ? ` take ${n}` : ''}`,
        () => edit({ prompt: `${p.prompt}${more}`, ratio, scene: words,
          piece: `${piece} slide-${i + 2}`,
          character: p.character, people: !!p.character,
          blankScreens: !!more, refs: [{ label: 'cover', bytes: cover }] }));
      // a slide whose monitors are planned has their screens pinned
      return slide.monitors && pin ? pin(slide.monitors, take) : take();
    };
    return [i, await adultShot({ ...doors, scene, shot,
      people: !!base })];
    })));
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
