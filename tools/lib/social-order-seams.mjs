// The social order's doors to the rest of the product (LEDGER 4rr, 4rs,
// 4sg, 4ry): the copywriter and the creative director on the runner
// (a model), pictures by Nano Banana 3 on fal, the senior matrix of
// org/approvals.json for the copy, and the delivery zip in the durable
// zip folder. The pieces and their pictures are kept under `base`
// (pieces/<client>/<order>/), so the client's screen can show them.
// The parts live beside this file: context, draw, keep, judge, vet,
// making, changes, senior and client (social-order-*.mjs).
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { isFilm } from './social-film.mjs';
import { withUsage } from './usage.mjs';
import { REAL } from './social-film.mjs';
import { pictureOrStandIn } from './social-pictures.mjs';
import { describeFilm } from './motion-gemini.mjs';
import { makeDesign } from './social-design.mjs';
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
import { briefStep } from './social-video-brief-step.mjs';
import { makingDoors } from './social-order-making.mjs';
import { changeDoors } from './social-order-changes.mjs';
import { heldMake, heldVideo, unlessLost } from './social-held.mjs';
import { seniorSeam } from './social-order-senior.mjs';
import { clientSeams } from './social-order-client.mjs';
import { claimFolders } from './social-folder-owner.mjs';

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
  // the seat asked for a talk's verdict, ruling and receipt: task → text
  talkSeat,
  // who answers in an approval talk: (input, work) → words
  talkAsk,
  // the client's standing wishes and the app's open lessons (4zh)
  wishFaults, wishSay, watchFor,
  // the buyer who reads the whole piece (4zd); likewise
  buyer,
  // three ideas and the buyer's choice before a piece is written
  ideas,
  // the reader of the client's comment: a mend or a no to the idea
  sorter,
  // the senior seat's fresh read after a last return (4er), and the root
  // its call runs from
  secondRead, root,
  // may the maker's labelled stand-in pass as a piece? Only a test's
  standIns = pictures !== pictureOrStandIn }) {
  const k = {
    given, plainBrief, base, platform, job, jobsRoot, spend, catalogue,
    motion, pictures, describe, genPorts, proof, brandOf, performanceOf,
    draw, trial, peopleDoor, metric, hashtags, memory, describePicture,
    filesGiven, arabicGate, directAsk, seeScreens, lockSeat, designer,
    stranger, wishFaults, wishSay, watchFor, buyer, ideas, sorter, standIns,
    secondRead, root, talkSeat,
    talkAsk,
  };
  // each part adds its own doors; a later part may use an earlier one
  Object.assign(k, contextDoors(k));
  Object.assign(k, drawingDoors(k));
  Object.assign(k, keepingDoors(k));
  Object.assign(k, judgingDoors(k));
  Object.assign(k, vettingDoors(k));
  // the video-brief, written and signed before a film is planned
  k.brief = briefStep(k);
  Object.assign(k, makingDoors(k));
  Object.assign(k, changeDoors(k));
  const { jobOf, script, writeMonth, next, forPiece, late } = k;
  // every seam runs as this order's job: a paid call anywhere inside
  // names the job's folder, service and order without being told
  const asJob = (seams) => Object.fromEntries(Object.entries(seams)
    .map(([name, f]) => [name, async (c, o, ...a) => {
      claimFolders(jobsRoot, jobOf(o), c, o);
      const run = () => withUsage({ job: jobOf(o), order: o,
        service: 'social-content', root: jobsRoot, spend },
      () => f(c, o, ...a));
      if (name === 'makeSet' || name === 'makePlan') {
        return heldMake(k.dir(c, o), jobOf(o), run);
      }
      if (name === 'makeNext') return unlessLost(k.dir(c, o), jobOf(o), run);
      if (name === 'makeVideo') return heldVideo(k.dir(c, o), jobOf(o), run);
      // a change whose comment cannot be read yet waits under its row
      return name === 'revise' ? unlessLost(k.dir(c, o), jobOf(o), () =>
        run().catch((e) => {
          if (e.unread !== 'comment-sort') throw e;
          return { held: [e.held] };
        }), (held) => ({ held })) : run();
    }]));
  const kept = clientSeams(k);
  return asJob(ofItsPiece({
    ...script,
    ...nextSeam(writeMonth, next, forPiece),
    // a file of the order by its bytes, for the films door
    fileSha: async (c, o, name) => {
      const at = path.join(k.dir(c, o), path.basename(name));
      try {
        return createHash('sha256')
          .update(fs.readFileSync(at)).digest('hex');
      } catch (e) {
        // missing: nobody let it go, so it waits
        if (e.code === 'ENOENT') return undefined;
        throw e;
      }
    },
    // the order form's door for a client's own file (pu-file-door)
    attachFile: (c, o, file) => attachFile(base, c, o, file),
    ...seniorSeam(k),
    ...kept,
    // one made again (4ra): a picture its maker never delivered has no
    // art to draw over, so it is asked of the maker afresh
    remake: (c, o, p) => (p.standIn && !isFilm(p) ? late(c, o, p)
      : kept.remake(c, o, p)),
  }, forPiece));
}
