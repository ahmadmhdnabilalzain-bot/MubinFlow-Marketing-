// Making a written piece whole: kept, pictured and filmed.
import path from 'node:path';
import { jobDir } from './social-pictures.mjs';
import { isFilm } from './social-film.mjs';
import { monthWriter } from './social-order-next.mjs';
import { inPiece } from './generation-lift.mjs';
import { withActions } from './actions.mjs';
import { scriptPiece, scriptSeams } from './social-order-script.mjs';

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
  const make = async (c, o, w, id, person, take) => {
    const r = await take(c, o, id, w, person);
    await samePicture(c, o, id);
    const m = await madeFilm(c, o, id, w, r.bytes);
    return asPiece(id, m.w, r, m.film);
  };
  // a written piece made whole: kept, pictured, filmed; one held at the
  // wish check is kept and nothing is paid for it yet
  const whole = async (c, o, w, id, person, take = picture) => {
    await keep(c, o, id, w);
    return w.unmade ? { ...asPiece(id, w, { standIn: false }), files: [] }
      : make(c, o, w, id, person, take);
  };
  // that piece, made when the judge has passed it (made again from the
  // kept pictures, which are never paid twice)
  const late = async (c, o, p) => ({ ...p,
    ...await make(c, o, written(c, o, p.id), p.id, undefined, picture) });
  const script = scriptSeams({ writeMonth, picture, pictured, madeFilm,
    keep, forPiece,
    written, asPiece, door, agents, briefOf, catalogue, motion,
    samePicture, dir, clientFiles });
  // one at a time, a video is its script until that is approved (4xa)
  const next = (c, o, w, id, person) => isFilm(w)
    ? scriptPiece(c, o, id, w, keep)
    : whole(c, o, w, id, person, pictured);
  return { writeMonth, forPiece, whole, late, script, next };
}
