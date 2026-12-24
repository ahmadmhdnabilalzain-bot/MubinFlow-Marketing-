// The pictures of a piece in the social order: who is shown, the cover
// and the slides, and a changed design laid over what was already paid for.
import { chainText, readChain } from './piece-chain.mjs';
import { coverIds, drawCover } from './social-cover.mjs';
import { falDoor } from './social-people.mjs';
import { doorsOf, personOf, scenePrompt, sceneSet } from './social-scenes.mjs';
import { adultShot } from './adult-shot.mjs';
import { AgeRefused } from './people-age.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pictureOrStandIn, jobDir } from './social-pictures.mjs';
import { isFilm } from './social-film.mjs';
import { picturePromptFaults } from './plan-picture.mjs';
import { finishPost } from './social-order-design.mjs';
import { usesLayout } from './social-layout-seam.mjs';
import { pictureSteps } from './social-order-picture.mjs';
import { mendOf, monitorsOf } from './social-direct.mjs';
import { lockedShot } from './social-lock.mjs';
import { ownScenes } from './social-own-scene.mjs';
import { screened, sameDesign } from './social-order-kept.mjs';
import { withPiece } from './action-steps.mjs';
import { assertApproved } from './social-script-approval.mjs';
import { assertWritten } from './social-writer-seat.mjs';

export function drawingDoors(k) {
  const {
    jobsRoot, pictures, proof, draw, peopleDoor, seeScreens, standIns,
    jobOf, door, dir, briefOf, brandFor, langsOf, lay,
  } = k;
  // the slides' own scenes, made from the cover's picture (4zb)
  const whoOf = async (c, o) => ({ order: o,
    business: (await briefOf(c, o)).business });
  const doorOf = (o, more) => peopleDoor ?? falDoor({ job: jobOf(o),
    dir: jobDir(jobsRoot, jobOf(o)), ...more });
  const sceneDoor = async (c, o, w, cover, keepIt, pin) => sceneSet({ w,
    cover, pin, who: await whoOf(c, o), keep: keepIt,
    doors: doorsOf(doorOf(o), jobDir(jobsRoot, jobOf(o))),
    edit: async (a) => doorOf(o, { blankScreens: a.blankScreens })
      .edit(a) });
  // the cover: who it shows is cast from written fields; a refusal for
  // age rewrites the scene and never stops the order
  const coverShot = async (c, o, w, words, id) => {
    // the whole chain goes to the picture's writer, not one line (5cm)
    const links = k.assertChain && readChain(dir(c, o), id);
    const above = links ? `\n\n${chainText(links)}` : '';
    const base = isFilm(w) ? null : personOf(w, await whoOf(c, o));
    const mend = mendOf(w, jobDir(jobsRoot, jobOf(o)));
    // a test's own picture maker asks no seat
    const doors = doorsOf(pictures === pictureOrStandIn ? doorOf(o) : {},
      jobDir(jobsRoot, jobOf(o)));
    return adultShot({ ...doors, scene: w.picture, people: !!base,
      shot: async (scene, people) => {
        const who = people && base ? await doors.cast(base, { scene,
          fields: w.design.people }) : null;
        const r = await pictures({ prompt: isFilm(w) ? scene
          : `${mend.words}${scenePrompt(scene, 0, who)}${words}${above}`,
        scene,
        ...(who ? { character: who } : {}), refs: mend.refs,
        people: people && !!base, blankScreens: !!words,
        ratio: isFilm(w) ? '9:16' : '4:5', job: jobOf(o),
        planCheck: (full) => picturePromptFaults({ ...w, picture: scene },
          full),
        dir: jobDir(jobsRoot, jobOf(o)) });
        if (r.underAge) throw new AgeRefused(r.why);
        return r;
      } });
  };
  // the picture, then its layout: `pre` is a picture already in hand
  const steps = pictureSteps({ dir: (c, o) => dir(c, o),
    standIns, cover: lay && (async (c, o, w) => (coverIds(w.picture)
      ? drawCover(w.picture, screened(await brandFor(c, o)),
        (await langsOf(c, o))[0]) : undefined)),
    scenes: sceneDoor,
    monitors: monitorsOf({ brandFor, seeScreens, door }),
    chosen: (c, o, w) => lockedShot(w, jobDir(jobsRoot, jobOf(o))),
    own: async (c, o, w, keep, pin, see) => ownScenes({ w, keep, pin, see,
      who: await whoOf(c, o),
      doors: doorsOf(doorOf(o), jobDir(jobsRoot, jobOf(o))),
      doorFor: () => doorOf(o, { blankScreens: true }) }),
    make: (c, o, w, words = '', id = '') => coverShot(c, o, w, words, id),
    finish: async (c, o, id, w, r) => finishPost({ id, w, r,
      dir: dir(c, o), draw, brand: await brandFor(c, o), proof,
      business: (await briefOf(c, o)).business,
      languages: await langsOf(c, o), ...(lay ? { layout:
        (a) => withPiece(w, () => lay({ c, o, ...a })) } : {}) }) });
  // a video's picture is paid for only once its script is approved
  const asked = (make) => async (c, o, id, w, ...rest) => {
    assertWritten(id, w);
    assertApproved(dir(c, o), id, w);
    await k.assertChain?.(c, o, id, w);
    return make(c, o, id, w, ...rest);
  };
  const picture = asked(steps.picture);
  const pictured = asked(steps.pictured);
  const artOf = (c, o, id, p) => {
    const art = path.join(dir(c, o), `${id}-art.png`);
    return { bytes: fs.readFileSync(fs.existsSync(art) ? art
      : path.join(dir(c, o), `${id}.png`)), standIn: p.standIn };
  };
  // a changed design is laid again over the picture already made
  // (a new picture prompt is a new picture, never the old one renamed)
  const redesign = async (c, o, id, w, old, p) => {
    const repictured = lay && usesLayout(w) && w.picture !== old.picture;
    if (sameDesign(w, old) && !repictured) return p;
    const r = await picture(c, o, id, w, repictured ? undefined
      : artOf(c, o, id, p));
    return { ...p, files: r.files, design: designOf(w, r) };
  };
  // the judge sees the words as kept, drawn: a check that stopped after
  // new words were kept left old slides under them (22 December). A
  // design already made is drawn again free.
  const asWritten = async (c, o, w, p) => {
    if (!lay || !usesLayout(w)) return p;
    const r = await picture(c, o, p.id, w, artOf(c, o, p.id, p));
    return { ...p, files: r.files, design: designOf(w, r) };
  };
  const designOf = (w, r) => r.design
    ?? (w.designSkipped ? { skipped: w.designSkipped } : undefined);
  return {
    whoOf, doorOf, sceneDoor, coverShot, picture, pictured, artOf, redesign,
    asWritten, designOf
  };
}
