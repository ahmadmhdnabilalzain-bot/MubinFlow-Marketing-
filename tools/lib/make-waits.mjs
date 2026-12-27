// A filed version that waits only for the client is not made again: the
// command says so and buys nothing. It is made again when what it was made
// from has changed, or with `--again "<why>"`.
import fs from 'node:fs';
import { printOf } from './ask-print.mjs';
import { sharedOf } from './make-text.mjs';
import { guidelinesOf } from './plan-guidelines.mjs';
import { keptPaid } from './needed-file.mjs';

/** The print of what a document of this order is made from: the read, the
 * facts, the client's answers and the rules. What the order merely holds
 * is left out: making the document adds to it. */
export function inputsOf(order, premake) {
  const file = order.businessRead?.file;
  // a look that fails is not "no read": the make is not asked again for it
  const read = file
    ? keptPaid(file, 'business read', null)?.toString('utf8') : undefined;
  return printOf(sharedOf({ ...order, records: [] }, read),
    guidelinesOf(premake).text);
}

/** Why the remake was asked, '' when it was not; null: asked with no why. */
export function againOf(opts) {
  if (opts.again === undefined) return '';
  return (opts.again !== true && String(opts.again).trim()) || null;
}

/** Whether the filed version waits for the client's word alone. A mark
 * with no print (filed before) counts as unchanged. */
export const waitsForClient = (order, artifact, inputs, stands) => {
  const mark = order.awaiting?.find((a) => a.artifact === artifact);
  return Boolean(mark) && stands && (!mark.inputs || mark.inputs === inputs);
};
