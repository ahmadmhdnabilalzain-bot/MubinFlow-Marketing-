// The way out of a held picture step: the client's own photo, sent in the
// chat. It reaches the order by the normal upload road (the signed intake),
// takes the step's place as its picture and is judged like any other. No
// paid make is spent on it.
import fs from 'node:fs';
import path from 'node:path';
import { readOrder } from './card-record.mjs';
import { intakePictures } from './client-pictures.mjs';
import { openRows } from './held-rows.mjs';
import { fileRemade, normalSpent, roundOf } from './picture-remake.mjs';

/** What the held row tells the account manager. */
export const FREES = 'It is freed by the client\'s own photo, sent in the '
  + 'chat.';

/** The matter of the step's own hold, where no talk is what holds it: a
 * row apart from the talk's, so neither hides or lifts the other. */
export const refusedMatter = (step) => `${step}/picture-refused`;
/** The matter a release of `matter` reaches: the refused picture's row is
 * its talk's too, so that releasing it buys the make its ruling asks. */
export const talkMatter = (matter) => matter
  .replace(/\/picture-refused$/, '/picture');

/** A usable photo of the client's that the step has not yet carried. */
function photoFor(order, step) {
  const used = [...order.records ?? [], ...order.superseded ?? []]
    .filter((r) => r.artifact === step)
    .flatMap((r) => (r.files ?? []).map((f) => path.resolve(f)));
  return intakePictures(order).map((p) => path.resolve(p.ref))
    .find((at) => fs.existsSync(at) && !used.includes(at));
}

/** True where a held step, its new picture spent, has a photo waiting. */
export function photoWaits(file, step, jobNumber) {
  const order = readOrder(file);
  return openRows(file, jobNumber)
    .some((r) => [`${step}/picture`, refusedMatter(step)].includes(r.matter))
    && normalSpent(order, step) && Boolean(photoFor(order, step));
}

/** Files the client's photo as the step's picture, where there is one. */
export async function filePhoto({ file, step, flow, made }) {
  const order = readOrder(file);
  const photo = photoFor(order, step);
  if (!photo) return null;
  const refused = await fileRemade(file, step, { ...made, client: true,
    files: [path.relative(process.cwd(), photo)] }, flow,
  roundOf(order, step) + 1);
  return refused ?? { ok: false, code: 'not-connected', message: `${step}: `
    + 'the client\'s photo waits for the creative director\'s review' };
}
