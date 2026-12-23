// The social order's doors to the rest of the product (LEDGER 4rr, 4rs,
// 4sg, 4ry): the copywriter and the creative director on the runner
// (a model), pictures by Nano Banana 3 on fal, the senior matrix of
// org/approvals.json for the copy, and the delivery zip in the durable
// zip folder. The pieces and their pictures are kept under `base`
// (pieces/<client>/<order>/), so the client's screen can show them.
// The parts live beside this file: context, draw, keep, judge, vet,
// making, changes, senior and client (social-order-*.mjs).
import { withUsage } from './usage.mjs';
import { REAL } from './social-film.mjs';
import { pictureOrStandIn } from './social-pictures.mjs';
import { describeFilm } from './motion-gemini.mjs';
import { makeDesign } from './social-design.mjs';
import { inParallel } from './parallel.mjs';
import { PARALLEL } from './social-order-form.mjs';
import { nextSeam, ofItsPiece } from './social-order-next.mjs';
import { gateCopy, postingDays, writeBrief }
  from './social-order-text.mjs';
import { mended, passOver, refusedOf } from './social-order-kept.mjs';
import { attachFile } from './social-motion-files.mjs';
import { contextDoors } from './social-order-context.mjs';
import { drawingDoors } from './social-order-draw.mjs';
import { keepingDoors } from './social-order-keep.mjs';
import { judgingDoors } from './social-order-judge.mjs';
import { vettingDoors } from './social-order-vet.mjs';
import { makingDoors } from './social-order-making.mjs';
import { changeDoors } from './social-order-changes.mjs';
import { seniorSeam } from './social-order-senior.mjs';
import { clientSeams } from './social-order-client.mjs';

export { gateCopy, postingDays, writeBrief };
export { mended, passOver, refusedOf };

/** The social order's seams. Every model call goes through the door:
 * it is made under the order's job, step, role and order id, so the
 * usage line records the rules and the brief it carried. */
export function socialSeams({ agents: given, briefOf: plainBrief, base,
  platform, job, jobsRoot, spend, catalogue, motion = REAL,
  pictures = pictureOrStandIn, describe = describeFilm, genPorts,
  proof = false, brandOf, performanceOf, draw = makeDesign, trial,
  peopleDoor, metric, hashtags = false, memory = false,
  describePicture, filesOf: filesGiven, arabicGate,
  // a test's writer for the direction of the pictures
  directAsk,
  // the seat that finds the blank screens of a photographed monitor
  seeScreens,
  // who looks at a take to be locked: { ask, model }
  lockSeat,
  // the design agent: with one, every post and carousel is laid out for
  // its order (a test's own writer keeps the old family path)
  designer,
  // the stranger who sees only the cover (4zb); none in a test's order
  stranger,
  // the client's standing wishes and the app's open lessons (4zh)
  wishFaults, watchFor,
  // the buyer who reads the whole piece (4zd); likewise
  buyer,
  // three ideas and the buyer's choice before a piece is written
  ideas,
  // the reader of the client's comment: a mend or a no to the idea
  sorter,
  // may the maker's labelled stand-in pass as a piece? Only a test's
  standIns = pictures !== pictureOrStandIn }) {
  const k = {
    given, plainBrief, base, platform, job, jobsRoot, spend, catalogue,
    motion, pictures, describe, genPorts, proof, brandOf, performanceOf,
    draw, trial, peopleDoor, metric, hashtags, memory, describePicture,
    filesGiven, arabicGate, directAsk, seeScreens, lockSeat, designer,
    stranger, wishFaults, watchFor, buyer, ideas, sorter, standIns,
  };
  // each part adds its own doors; a later part may use an earlier one
  Object.assign(k, contextDoors(k));
  Object.assign(k, drawingDoors(k));
  Object.assign(k, keepingDoors(k));
  Object.assign(k, judgingDoors(k));
  Object.assign(k, vettingDoors(k));
  Object.assign(k, makingDoors(k));
  Object.assign(k, changeDoors(k));
  const { jobOf, script, writeMonth, next, forPiece, whole } = k;
  // every seam runs as this order's job: a paid call anywhere inside
  // names the job's folder, service and order without being told
  const asJob = (seams) => Object.fromEntries(Object.entries(seams)
    .map(([k, f]) => [k, (c, o, ...a) => withUsage({ job: jobOf(o),
      order: o, service: 'social-content', root: jobsRoot, spend },
    () => f(c, o, ...a))]));
  return asJob(ofItsPiece({
    ...script,
    ...nextSeam(writeMonth, next, forPiece),
    // the order form's door for a client's own file (pu-file-door)
    attachFile: (c, o, file) => attachFile(base, c, o, file),
    async makeSet(c, o, n, at, firstDay, mix) {
      try {
        const { made, people, win } = await writeMonth(c, o, n, at,
          firstDay, mix);
        // every piece of the month is made at once, up to the limit
        const pieces = await inParallel(made, PARALLEL, async (w, i) =>
          whole(c, o, w, `p${i + 1}`, people[i]));
        return { ok: true, pieces, ...(win ? { winners: win } : {}) };
      } catch (e) { return { ok: false, message: String(e.message) }; }
    },
    ...seniorSeam(k),
    ...clientSeams(k),
  }, forPiece));
}
