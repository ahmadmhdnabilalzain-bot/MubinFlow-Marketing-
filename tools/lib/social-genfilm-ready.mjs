// What a film has in hand before its first paid shot: its parts made and
// judged, the gate passed, every shot's made files bound, and the person
// taken from the cast sheet.
import { keptBytes } from './needed-file.mjs';
import { shapeOfFilm } from './social-genfilm-shape.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { makeParts } from './social-genfilm-parts.mjs';
import { madeFile, preparedGate, readMade }
  from './social-genfilm-prepared.mjs';
import { judgeTake, makeTestTake } from './social-genfilm-testtake.mjs';
import { planShots } from './social-genfilm-plan.mjs';
import { bindShot } from './social-genfilm-shotrefs.mjs';

const at = (dir, name) => path.join(dir, name);

/** The made picture of the film's nth person (the lead first). */
export function castPicture(list, dir, n) {
  const cast = Array.isArray(list?.cast) ? list.cast : [];
  const lead = cast.find((c) => c.lead) ?? cast[0];
  const who = [lead, ...cast.filter((c) => c !== lead)][n];
  return who?.sheet ? { bytes: face(at(dir, who.sheet)),
    costUsd: 0 } : undefined;
}

/** The cast picture at `file`; unreadable or gone, the film waits. */
function face(file) {
  try {
    const bytes = keptBytes(file, 'cast picture');
    if (bytes) return bytes;
    throw new Error(`unreadable: the cast picture ${file} cannot be read `
      + '(it is gone)');
  } catch (e) {
    throw Object.assign(new Error(`${e.message}: put it back; the film `
      + 'waits until then'), { unprepared: true });
  }
}

/** The plan with each shot's made files; throws before anything is paid
 * when a named part cannot be sent. */
export function bindShots({ plan, list, dir }) {
  if (!Array.isArray(list?.shotList)) return plan;
  let opens;
  return { ...plan, shots: plan.shots.map((s) => {
    const entry = list.shotList.find((e) => e.shot === s.id);
    const bound = bindShot({ list, entry, dir, s, model: s.model, opens });
    opens = entry.end;
    return { ...s, bound, fn: bound.fn };
  }) };
}

export async function speakerOf({ film, id, dir, d, list }) {
  if (!film.speaker) return undefined;
  // where a sheet is on file the person is that picture: no portrait
  const made = castPicture(list, dir, 0);
  const p = made ?? await d.portrait({ look: film.speaker.look,
    shape: shapeOfFilm(film), piece: `${id} speaker` });
  const file = at(dir, `${id}-speaker.png`);
  fs.writeFileSync(file, p.bytes);
  // before the voice is made or bound: a picture that is not one face
  // cannot hold a face from shot to shot (the face measure refuses it)
  const faces = await d.faces(file);
  if (faces !== 1) throw new Error(`the speaker picture shows ${faces} `
    + `face${faces === 1 ? '' : 's'}; exactly one is needed, so no voice `
    + 'was made and no shot was paid for');
  return { bytes: p.bytes, costUsd: p.costUsd ?? 0 };
}

/** The last test take's verdict filed, or the refusal that says why. */
async function judged({ id, dir, d, plan }) {
  try { await judgeTake({ id, dir, d, plan }); return undefined; } catch (e) {
    return { refused: { unprepared: true, error: 'the test take was not '
      + `judged: ${e.message}` } };
  }
}

/** What the film still lacks is made, then the gate: a test take that
 * was judged opens the gate again; an unjudged one waits. */
export async function readied({ film: asked, id, dir, d, files, approved }) {
  // where the flow makes the parts, a list the writer sends is not one:
  // its pictures were never judged
  const film = d.parts ? { ...asked, prepared: undefined } : asked;
  const plan = planShots(film).shots;
  if (d.parts && approved) {
    const parts = await makeParts({ film, plan, id, dir, d, files });
    if (parts.held) return { refused: { unprepared: true, error:
      `the film is not prepared: ${parts.held}` } };
    // a take that was paid for and not yet judged is judged now
    const last = readMade(madeFile(dir, id)).testTake?.at(-1);
    if (last && last.pass === undefined) {
      const failed = await judged({ id, dir, d, plan });
      if (failed) return failed;
    }
  }
  for (;;) {
    const gate = preparedGate({ film, id, dir, check: d.prepared, plan,
      approved, record: d.modelRecord });
    if (!gate.test) return gate;
    const taken = await makeTestTake({ film, id, dir, d, ...gate.test });
    if (!taken.testTake || !d.parts) return { ...gate, taken };
    const failed = await judged({ id, dir, d, plan });
    if (failed) return failed;
  }
}

