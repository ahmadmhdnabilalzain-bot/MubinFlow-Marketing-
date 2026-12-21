// The stand-in order of the fx live run: the R2 order (a fictional UAE
// coffee roastery, nothing here is a client's) with a concept that
// asks for the new fx blocks. The earlier steps are filed records.
import fs from 'node:fs';
import path from 'node:path';
import { seedOrder, standInPicture, STAND_IN }
  from '../web-assemble/seed.mjs';

export { standInPicture, STAND_IN };

const TREATMENT = ''
  + 'Place at least six of these fx blocks, each once, each holding '
  + 'its real words as the fallback. The hero is a dark band with the'
  + ' block bg-liquid behind its headline. The header menu is the '
  + 'block nav-fx (mode dock) around three real links. Under the '
  + 'hero, the block text-swap turns the three phrases Roasted on '
  + 'Thursday, Shipped on Friday, Brewed on Saturday, each in its own'
  + ' <li>. In the roast section the block text-marks (mode mark) '
  + 'wraps two real phrases in <em>. The Saturday cupping card is the'
  + ' block glow-surfaces (mode spotlight) with its real words. A '
  + 'shipping line over the block globe (lang en) says the bags go to'
  + ' all seven emirates. The page headline itself is the block text-'
  + 'cycle.';

/** Writes the order folder and sets the fx concept. */
export function seedFx(out) {
  const file = seedOrder(out);
  const cf = path.join(path.dirname(file), 'concept.json');
  const doc = JSON.parse(fs.readFileSync(cf, 'utf8'));
  doc.body.landingConcepts[0].heroTreatment = TREATMENT;
  fs.writeFileSync(cf, JSON.stringify(doc));
  return file;
}
