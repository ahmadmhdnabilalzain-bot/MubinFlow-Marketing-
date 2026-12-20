// What a seat's drafted reply may cost (LEDGER 4td): estimated from the
// packed input before the call, refused above the cap. The estimate
// is held high on purpose: a call that comes in under it is a call
// that was safe to make. Default USD 0.25 for each reply; the host
// sets another with MF_SEAT_REPLY_CAP_USD.
export const DEFAULT_SEAT_CAP_USD = 0.25;
/** USD per million input tokens written to the 1-hour cache (twice the
 * plain input price), and per million output tokens, by model. */
const PRICE = { sonnet: { write: 6, out: 15 }, haiku: { write: 2, out: 5 },
  opus: { write: 10, out: 25 } };
/** What the command itself carries on a lean call (seen: about 4,200
 * tokens), with room; and the longest reply a seat is asked for. */
const OVERHEAD_TOKENS = 6000;
const OUT_TOKENS = 1000;
/** What one picture sent to a judge may cost, in tokens: measured on
 * the app's own screenshots at 860 to 1,910 tokens each (the tall ones
 * most), with room (docs/verification/w-s9-picture-tokens.txt). */
export const PICTURE_TOKENS = 2500;
/** Characters to a token, held low: Arabic packs more into a token
 * less well than English. */
const CHARS_PER_TOKEN = 2.5;

/** The cap of any other seat call (a judge, a reader, a gate seat):
 * larger, as these may carry pictures; MF_SEAT_CALL_CAP_USD. */
export const DEFAULT_CALL_CAP_USD = 1;
export function callCapUsd(env = process.env) {
  const n = Number(env.MF_SEAT_CALL_CAP_USD);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_CALL_CAP_USD;
}

export function seatCapUsd(env = process.env) {
  const n = Number(env.MF_SEAT_REPLY_CAP_USD);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_SEAT_CAP_USD;
}

/** The tokens a call may carry: the command, the pictures, the text. */
export const estimateSeatTokens = (system, task, pictures = 0) =>
  OVERHEAD_TOKENS + pictures * PICTURE_TOKENS
    + Math.ceil((String(system).length + String(task).length)
      / CHARS_PER_TOKEN);

/** The most a call of `alias` may cost for this system and task text. */
export function estimateSeatUsd(alias, system, task, pictures = 0) {
  const p = PRICE[alias] ?? PRICE.opus;
  const tokens = estimateSeatTokens(system, task, pictures);
  return (tokens * p.write + OUT_TOKENS * p.out) / 1e6;
}

/** Why a seat draft may not be made, or null. */
export function seatCostProblem(alias, system, task, cap = seatCapUsd(),
  pictures = 0) {
  const e = estimateSeatUsd(alias, system, task, pictures);
  return e > cap + 1e-9
    ? `this call may cost up to USD ${e.toFixed(4)}; the cap is USD `
      + cap.toFixed(2) : null;
}
