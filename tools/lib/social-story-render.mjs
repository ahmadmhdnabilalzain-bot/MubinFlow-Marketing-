// The story film on the studio's composition route (the same route a
// single-component motion takes), and its poster: a still of the hook,
// so a film that shows no picture buys none.
import { paceOf } from './social-story-pace.mjs';
import { soundsOf, storyComposition } from './social-story-comp.mjs';
import { renderComp, stillOf, withPlate } from './social-motion.mjs';

const shows = (story, kind) => story.beats.some((b) => b.show.kind === kind);
const needsPicture = (motion) => shows(motion.story, 'picture');

/** Renders the story: { ok, film, sheet, measures, frames }. */
export async function renderStory({ motion, plate, id, dir, brand }) {
  const { story } = motion;
  try {
    return await withPlate(needsPicture(motion) ? plate : null, (file) => {
      const comp = storyComposition(story, { brand, plate: file });
      return renderComp({ ...comp, soundEvents: soundsFor(story) }, id, dir);
    });
  } catch (e) {
    return { ok: false, message: String(e?.message ?? e).slice(0, 500) };
  }
}

const soundsFor = (story) => soundsOf(story.beats, paceOf(story.beats));

/** The poster of the film: its hook, once everything of it has landed. */
export async function storyPoster({ motion, plate, brand }) {
  const p = paceOf(motion.story.beats).beats[0];
  return withPlate(needsPicture(motion) ? plate : null, (file) => stillOf(
    storyComposition(motion.story, { brand, plate: file }),
    (p.frames - 12) / 30));
}
