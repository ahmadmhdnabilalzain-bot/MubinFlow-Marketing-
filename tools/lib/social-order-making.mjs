// Making a written piece whole: kept, pictured and filmed.
import path from 'node:path';
import { jobDir } from './social-pictures.mjs';
import { isFilm } from './social-film.mjs';
import { monthWriter } from './social-order-next.mjs';
import { inPiece } from './generation-lift.mjs';
import { withActions } from './actions.mjs';
import { assertFiles } from './social-held.mjs';
import { orSetAside, scriptPiece, scriptSeams }
  from './social-order-script.mjs';

export function makingDoors(k) {
  const {
    platform, jobsRoot, catalogue, motion, performanceOf, peopleDoor, metric,
    agents, jobOf, catFor, door, written, mem, briefOf, tagged, picture, dir,
    pictured, keep, asPiece, resume, sortOf, saidBefore, chooseIdea,
    designed, vetted, madeFilm, fresh, samePicture, wished, clientFiles
  } = k;
  const writeMonth = monthWriter({ saidBefore, performanceOf, metric, keep,
    mem, door, chooseIdea, sortOf, resume,
    agents, briefOf, platform, catFor, tagged, designed, vetted, fresh,
    wished,
    jobOf, jobsRoot, peopleDoor });
  // the piece being made, named for the owner's one-use lifts (4yv)
  const forPiece = (o, id, fn) => inPiece({ order: o, piece: id,
    runsDir: path.join(jobDir(jobsRoot, jobOf(o)), 'lifts') },
  () => withActions({ pieceId: id }, fn));
  // a written piece made whole: kept, pictured, filmed
  const whole = async (c, o, w, id, person, take = picture) => {
    await keep(c, o, id, w);
    const r = await take(c, o, id, w, person);
    await samePicture(c, o, id);
    const m = await madeFilm(c, o, id, w, r.bytes);
    return assertFiles(dir(c, o), id, w, asPiece(id, m.w, r, m.film), r.why);
  };
  const script = scriptSeams({ writeMonth, picture, pictured, madeFilm,
    keep, forPiece,
    written, asPiece, door, agents, briefOf, catalogue, motion,
    samePicture, dir, clientFiles, catFor });
  // one at a time, a video is its script until that is approved (4xa)
  const next = (c, o, w, id, person) => orSetAside(dir(c, o), async () => (
    isFilm(w) || (await briefOf(c, o)).wordsFirst
      ? scriptPiece(c, o, id, w, keep)
      : whole(c, o, w, id, person, pictured)));
  return { writeMonth, forPiece, whole, script, next };
}
