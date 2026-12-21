// The film of a reel or a story in the social order (LEDGER 4vy, R3):
// what refuses a piece's motion in words before any render, the piece's
// film record once the studio has rendered it (or why it did not), and
// the facts the creative director reads (paths, never the bytes).
// `mp` is the motion's two doors: { refusal, render } of
// social-motion.mjs; a test passes its own.
import path from 'node:path';
import { CANVAS, motionRefusal, renderMotion } from './social-motion.mjs';

export const REAL = { refusal: motionRefusal, render: renderMotion };

/** A reel or a story is a video; a post and a carousel are pictures. */
export const isFilm = (w) => w.kind === 'reel' || w.kind === 'story';

/** Why the piece's motion cannot be rendered, in words; [] if it can. */
export async function motionReasons(w, mp = REAL) {
  if (isFilm(w)) return mp.refusal(w.motion);
  return w.motion ? [`a ${w.kind} is a picture and carries no motion; `
    + 'only a reel or a story does'] : [];
}

/** The piece's film record: made, or `{ error }`. Not a film: none. */
export async function makeFilm({ w, plate, id, dir, mp = REAL }) {
  if (!isFilm(w)) return undefined;
  const r = await mp.render({ motion: w.motion, plate, id, dir });
  if (!r.ok) return { error: r.message };
  return { file: path.basename(r.film),
    contactSheet: path.basename(r.sheet), lengthMs: r.measures.lengthMs,
    frames: r.measures.framesWritten, width: CANVAS.width,
    height: CANVAS.height, frameTimesMs: r.frames };
}

/** What the seat is given of a film: full paths, or the error. */
export function factsOf(dir, film) {
  if (!film) return undefined;
  if (film.error) return { error: film.error };
  return { ...film, file: path.join(dir, film.file),
    contactSheet: path.join(dir, film.contactSheet) };
}

/** The piece's files: the film first (when made), then the plate. */
export const filesOf = (id, film) => [
  ...(film?.file ? [film.file] : []), `${id}.png`];

export const sameMotion = (a, b) =>
  JSON.stringify(a.motion ?? null) === JSON.stringify(b.motion ?? null);
