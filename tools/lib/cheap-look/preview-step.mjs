// The cheap-look block's steps in a concept preview (preview-run.mjs).
import fs from 'node:fs';
import { smallOf } from '../card-preview-read.mjs';
import { eyePicture, PAID_LIMIT, THINK_ANEW } from './gate.mjs';

/** The whole list is looked for on the picture before anyone sees it
 * (5co); one broken line sends it back, whoever judges. Returns the
 * round's refusal, or null. */
export async function lookAt({ model, d, k, png, spend }) {
  const eye = d.eye ?? ((file) => eyePicture(file,
    smallOf(fs.readFileSync(file)).bytes, { ask: d.ask, model }));
  const got = await eye(png);
  spend(got.costUsd ?? 0);
  if (got.ok) return null;
  k.broke = (k.broke ?? 0) + 1;
  return { kind: 'floor', plain: got.faults, fix: got.faults.map((f) =>
    `The last image went back: ${f}.`) };
}

/** After two paid makes that broke a line, no third: the reasons with
 * the order to think it anew; null while another make is allowed. */
export const tooMany = (k, plain) => (k.broke >= PAID_LIMIT
  ? [...plain, THINK_ANEW] : null);
