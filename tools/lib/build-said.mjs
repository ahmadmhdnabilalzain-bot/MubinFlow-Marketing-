// Why our own checks refused the last build, kept on the order until one
// is filed: the builder's next try is told it, and a hold names it.
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';

const reason = (file) => readOrder(file).buildRefused;

/** `note` for the builder, with the last refusal where one stands. */
export const toBuilder = (file, note) => (reason(file)
  ? `${note}\nOur checks refused your last build, so mend this too: ${
    reason(file)}` : note);

/** `why` for a talk, a row or the order, with the last refusal. */
export const named = (file, why) => (reason(file)
  ? `${why}. The last build was refused: ${reason(file)}` : why);

/** Files what came of a build: a refusal is said and kept, a filed build
 * clears it. One that could not be tried (not connected) changes neither.
 * Returns `result`. */
export function noted(file, result) {
  if (result.code === 'not-connected') return result;
  const order = readOrder(file);
  if (result.ok === false) {
    console.log(`build refused: ${result.message}`);
    writeOrder(file, { ...order, buildRefused: String(result.message) });
  } else if (order.buildRefused !== undefined) {
    const { buildRefused: _, ...rest } = order;
    writeOrder(file, rest);
  }
  return result;
}
