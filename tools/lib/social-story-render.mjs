// The story film on the studio's composition route (the same route a
// single-component motion takes). The whole film stands in the piece's
// picture, and what was rendered is measured before it is accepted.
import fs from 'node:fs';
import path from 'node:path';
import { paceOf } from './social-story-pace.mjs';
import { soundsOf, storyComposition } from './social-story-comp.mjs';
import { renderComp, stillsOf, withPlate } from './social-motion.mjs';
import { coverage, fillFault, halfGray, longestStill, motionFrames,
  stillFault } from './social-story-look.mjs';

const writeTemp = (f, bytes) => { fs.writeFileSync(f, bytes); return f; };
const dropTemp = (f) => fs.rmSync(f, { force: true });
const LOST = /crashed|has been closed/i;
const NO_PICTURE = 'a story film stands in one real place: give `picture`';

/** The frame of each beat at which all of it has landed. */
export const settled = (pace) => pace.beats.map((p) =>
  p.from + p.frames - 14);

/** Why the rendered film cannot be shown, in words. A picture beat is
 * filled by its scene, so only the drawn beats are measured. */
async function lookFaults(film, comp, story) {
  const pace = paceOf(story.beats);
  const drawnAt = story.beats.map((b, i) => (b.show.kind === 'picture' ? null
    : { n: i + 1, t: settled(pace)[i] / 30 })).filter(Boolean);
  const bare = await stillsOf({ ...comp, tracks: comp.tracks.slice(0, 1) },
    drawnAt.map((d) => d.t));
  const file = path.join(path.dirname(film), `.bare-${process.pid}.png`);
  const shares = drawnAt.map((d, i) => coverage(halfGray(film, d.t),
    halfGray(writeTemp(file, bare[i]))));
  dropTemp(file);
  return [...shares.flatMap((s, i) => fillFault(s, drawnAt[i].n)),
    ...stillFault(longestStill(motionFrames(film)))];
}

/** Renders the story: { ok, film, sheet, measures, frames }. */
export async function renderStory({ motion, plate, id, dir, brand }) {
  const { story } = motion;
  if (!plate) return { ok: false, message: NO_PICTURE };
  try {
    return await withPlate(plate, async (file) => {
      const comp = storyComposition(story, { brand, plate: file });
      const whole = { ...comp,
        soundEvents: soundsOf(story.beats, paceOf(story.beats)) };
      let out = await renderComp(whole, id, dir);
      // a browser killed for memory on a busy host is tried once more
      if (!out.ok && LOST.test(out.message)) {
        out = await renderComp(whole, id, dir);
      }
      if (!out.ok) return out;
      const why = await lookFaults(path.resolve(dir, out.film), comp, story);
      return why.length ? { ok: false, message: why.join('; ') } : out;
    });
  } catch (e) {
    return { ok: false, message: String(e?.message ?? e).slice(0, 500) };
  }
}
