// The one bound on an order's shared context (4px): what the smallest
// model that seats it takes, less room for its answer. No part is cut.
// No step summarises the client's talk, so over the bound the call is
// refused, naming the largest part and its size. A single text the
// client supplied is held to the shared client bound.
import { overLong } from './client-bounds.mjs';

export const WINDOW_TOKENS = 200_000;
export const ANSWER_TOKENS = 64_000;
// Arabic runs near two characters a token; English runs longer
const CHARS_PER_TOKEN = 2;
export const CONTEXT_MAX = (WINDOW_TOKENS - ANSWER_TOKENS)
  * CHARS_PER_TOKEN;

/** `parts`, unchanged, or an Error in plain words. `client`: the texts
 * the client supplied one by one. */
export function guardContext(parts, client) {
  const long = overLong(client, 'the client\'s');
  if (long.length) throw new Error(long.join('; '));
  const rows = Object.entries(parts);
  const size = rows.reduce((a, [, v]) => a + String(v).length, 0);
  if (size <= CONTEXT_MAX) return parts;
  const [name, v] = rows.reduce((a, b) => (String(b[1]).length
    > String(a[1]).length ? b : a));
  throw new Error(`the order's context is ${size} characters, more than `
    + `the ${CONTEXT_MAX} the model can take with room to answer; the `
    + `largest part is "${name}" at ${String(v).length} characters. `
    + 'Nothing was sent or cut.');
}
