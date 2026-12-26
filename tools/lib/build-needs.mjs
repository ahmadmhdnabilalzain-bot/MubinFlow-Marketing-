// What a paid build of a site is judged and made on (the approved picture
// and the built page), read before anything is bought: one of them
// unreadable, nothing is bought and one row on the order says which file,
// of which piece, and what to do. Put back, the step goes on and the row
// goes.
import path from 'node:path';
import { buildRecordOf } from './build-folder.mjs';
import { approvedPictures, pictureFaults } from './build-match.mjs';
import { readOrderFile } from './hand-edit.mjs';
import { atRoot, holdFor, unreadOf } from './needed-file.mjs';

const MATTER = 'build-paper';
const BACK = 'put it back and release this row; nothing is bought until '
  + 'then';

function pictures(order) {
  return approvedPictures(order).filter((p) => pictureFaults(p).length)
    .map((p) => `the approved picture of ${p.concept} ${p.image} is gone, `
      + `empty or not the approved one: ${BACK}`);
}

function page(order, orderFile) {
  const dir = buildRecordOf(order)?.rec.buildDir;
  if (!dir) return [];
  const why = unreadOf('built page', atRoot(path.resolve(
    path.dirname(orderFile), dir, 'index.html')));
  return why ? [`${why}: ${BACK}`] : [];
}

/** The picture the builder puts on the page (copyHero's own). */
function hero(order) {
  const file = (order.records ?? []).findLast((r) => r.artifact
    === 'website-concept-pictures' && r.files?.[0])?.files[0];
  if (!file || !/\.(png|jpe?g|webp|svg)$/i.test(file)) return [];
  const why = unreadOf('hero picture', path.resolve(file));
  return why ? [`${why}: ${BACK}`] : [];
}

/** Why a paid build may buy nothing now, said on its one row; [] when all
 * is there, and the row is gone. `built: false`: the maker, who makes the
 * page anew and needs none. */
export function buildUnread(orderFile, job, more = [], built = true) {
  const order = readOrderFile(orderFile);
  const old = built ? page(order, orderFile) : [];
  return holdFor(orderFile, job, [...pictures(order), ...hero(order), ...old,
    ...more.map((why) => `${why}: ${BACK}`)], MATTER);
}
