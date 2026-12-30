// Making a written piece whole: kept, pictured and filmed.
import fs from 'node:fs';
import path from 'node:path';
import { jobDir } from './social-pictures.mjs';
import { isFilm } from './social-film.mjs';
import { monthWriter } from './social-order-next.mjs';
import { peopleFrames, pieceMade, replacePerson }
  from './social-order-design.mjs';
import { inPiece } from './generation-lift.mjs';
import { withActions } from './actions.mjs';
import { scriptPiece, scriptSeams } from './social-order-script.mjs';
import { STOPPED, stoppedNow, withStopLook } from './stop-look.mjs';
import { assertBriefed } from './social-video-brief.mjs';

export function makingDoors(k) {
  const {
    platform, jobsRoot, catalogue, motion, performanceOf, peopleDoor, metric,
    agents, jobOf, catFor, door, written, mem, briefOf, tagged, picture, dir,
    pictured, keep, asPiece, resume, sortOf, saidBefore, chooseIdea,
    designed, vetted, madeFilm, stillOf, fresh, samePicture, wished,
    clientFiles,
    artOf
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
    const held = { ...asPiece(id, w, { standIn: false }), files: [] };
    if (w.unmade) return held;
    assertBriefed(dir(c, o), id, w);
    const { got, failed } = await pieceMade(() => make(c, o, w, id, person,
      take));
    return failed ? { ...held, design: { failed } } : got;
  };
  // that piece, made when the judge has passed it (made again from the
  // kept pictures, which are never paid twice)
  // the person the set's other posts show: edited from their first frame
  const piecesOf = (c, o) => {
    const ids = fs.readdirSync(dir(c, o))
      .filter((f) => /^p\d+\.json$/.test(f)).map((f) => f.slice(0, -5))
      .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
    return { ids, ws: ids.map((x) => written(c, o, x)) };
  };
  // the other posts whose frame shows the set's person
  const shownWith = (c, o, id, { ids, ws }) => ids.filter((x, i) => x !== id
    && ws[i].design?.people && !ws[i].unmade
    && fs.existsSync(path.join(dir(c, o), `${x}-art.png`)));
  const latePerson = async (c, o, id) => {
    const set = piecesOf(c, o);
    const { ids, ws } = set;
    const at = ids.indexOf(id);
    if (!ws[at]?.design?.people) return undefined;
    const [made] = shownWith(c, o, id, set);
    return (await peopleFrames({ ws, skip: (i) => i !== at,
      first: made && artOf(c, o, made, {}), order: o, job: jobOf(o),
      business: (await briefOf(c, o)).business,
      dir: jobDir(jobsRoot, jobOf(o)), door: peopleDoor }))[at];
  };
  const lateMake = async (c, o, p, stopped) => {
    // the last look before anything is sent to be paid for
    if (await stopped?.()) return null;
    const w = written(c, o, p.id);
    // a video is its script until the client approves it: nothing made
    if (isFilm(w)) {
      return { ...p, ...await scriptPiece(c, o, p.id,
        { ...w, unmade: undefined }, keep) };
    }
    const made = await make(c, o, w, p.id,
      await latePerson(c, o, p.id), picture);
    // a stop said meanwhile: what was made is kept, and goes nowhere
    return await stopped?.() ? null : { ...p, ...made };
  };
  // every paid send under this looks for the stop itself
  const late = (c, o, p, stopped) => withStopLook(stopped,
    () => lateMake(c, o, p, stopped)).catch((e) => {
    if (String(e?.message).includes(STOPPED)) return null;
    throw e;
  });
  // the seat declared this face wrong: another person for the set, this
  // post drawn with them now; the passed ones are only named
  const newFace = async (c, o, id, w) => {
    if (!w.design?.people) return [];
    if (await stoppedNow()) throw new Error(STOPPED);
    const passed = shownWith(c, o, id, piecesOf(c, o));
    replacePerson(jobDir(jobsRoot, jobOf(o)), o);
    await picture(c, o, id, w, await latePerson(c, o, id));
    return passed;
  };
  const script = scriptSeams({ writeMonth, picture, stillOf, madeFilm,
    keep, forPiece, brief: k.brief,
    written, asPiece, door, agents, briefOf, catalogue, motion,
    samePicture, dir, clientFiles, jobOf });
  // one at a time, a video is its script until that is approved (4xa)
  const next = (c, o, w, id, person) => isFilm(w)
    ? scriptPiece(c, o, id, w, keep)
    : whole(c, o, w, id, person, pictured);
  return { writeMonth, forPiece, whole, late, script, next, newFace };
}
