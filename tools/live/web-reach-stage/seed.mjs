// The stand-in order of the stage live run: the R2 order (a fictional
// UAE coffee roastery, nothing here is a client's) with a concept that
// asks for stage blocks. The earlier steps are filed records.
import fs from 'node:fs';
import path from 'node:path';
import { seedOrder, standInPicture, STAND_IN }
  from '../web-assemble/seed.mjs';

export { standInPicture, STAND_IN };

const TREATMENT = 'The hero is the order\'s own picture of a copper bean, '
  + 'hung as cloth: place the block cloth-layer, its mount holds the '
  + '<img> of the order\'s picture file as its picture. The roast section '
  + 'sits on a slow coast world: place the block env-scene (family '
  + 'coast, time dusk) with short light text on it. The cupping section '
  + 'fades up as it scrolls into view: place the block scene-events and '
  + 'style its inner block with opacity:var(--mf-amount,1). Each block '
  + 'holds its real text as the fallback.';

/** Writes the order folder and sets the stage concept. */
export function seedStage(out) {
  const file = seedOrder(out);
  const cf = path.join(path.dirname(file), 'concept.json');
  const doc = JSON.parse(fs.readFileSync(cf, 'utf8'));
  doc.body.landingConcepts[0].heroTreatment = TREATMENT;
  fs.writeFileSync(cf, JSON.stringify(doc));
  return file;
}
