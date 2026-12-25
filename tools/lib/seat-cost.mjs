// What a seat's drafted reply is expected to cost (LEDGER 4td, 4ui):
// estimated from the packed input before the call and logged beside the
// actual cost. It is an expectation, never a limit: no cap refuses or
// stops a Claude call (4ui). A call above it is flagged with its reason
// (tools/lib/cost-flag.mjs). The estimate is held high on purpose: the
// cold one (the door's prefix written to the cache); a warm call costs a
// fifth of that or less (LEDGER 4tz).
/** USD per million tokens by model alias, from the provider's list
 * prices for the 5.6 seats
 * (Haiku: 5.5), as tools/lib/usage-prices.json holds them (held equal
 * by tools/review-models-56.test.mjs): written to the one hour cache, read
 * from it, and output. The estimate is the cold one, the worst. */
export const PRICE = { sonnet: { write: 4, read: 0.1, out: 10 },
  haiku: { write: 0.2, read: 0.01, out: 0.5 },
  opus: { write: 8, read: 0.2, out: 20 } };
/** What the command itself carries on a lean call (measured: 4,239
 * tokens), and the longest reply a seat is asked for (the measured
 * replies were 260 to 280 tokens, English and Arabic together). */
const OVERHEAD_TOKENS = 4300;
export const EXPECTED_OUT_TOKENS = 600;
const OUT_TOKENS = EXPECTED_OUT_TOKENS;
/** What one picture sent to a judge may cost, in tokens: measured on
 * the app's own screenshots at 860 to 1,910 tokens each (the tall ones
 * most), with room (docs/verification/w-s9-picture-tokens.txt). */
export const PICTURE_TOKENS = 2500;
/** Characters to a token of the door's rules and a message (measured:
 * 43,342 characters, 20,385 tokens in all, so 2.67). */
const CHARS_PER_TOKEN = 2.6;

/** The tokens a call may carry: the command, the pictures, the text. */
export const estimateSeatTokens = (system, task, pictures = 0) =>
  OVERHEAD_TOKENS + pictures * PICTURE_TOKENS
    + Math.ceil((String(system).length + String(task).length)
      / CHARS_PER_TOKEN);

/** What a call of `alias` is expected to cost for this system and task
 * text (a worst case of the cold cache; not a limit). */
export function estimateSeatUsd(alias, system, task, pictures = 0,
  opts = {}) {
  const p = PRICE[alias] ?? PRICE.opus;
  const tokens = estimateSeatTokens(system, task, pictures);
  // the door's rules prefix is cached: written once (cold), then read
  // at the cache-read price (warm), as the API bills (LEDGER 4sk)
  const pre = Math.min(tokens, Math.ceil(String(opts.prefix ?? "").length
    / CHARS_PER_TOKEN));
  const preRate = opts.warm ? p.read : p.write;
  return ((tokens - pre) * p.write + pre * preRate
    + OUT_TOKENS * p.out) / 1e6;
}

/** The same call said apart: the first one, which writes the cached
 * system text, and one that reads it. The message (pictures and task)
 * is written each time. `system` is the whole stable text sent. */
export function estimateSeatCalls(alias, system, message, pictures = 0) {
  const at = (warm) => estimateSeatUsd(alias, system, message, pictures,
    { prefix: system, warm });
  return { tokens: estimateSeatTokens(system, message, pictures),
    firstUsd: at(false), cachedUsd: at(true) };
}
