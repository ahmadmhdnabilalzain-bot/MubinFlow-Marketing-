// What a seat's drafted reply may cost (LEDGER 4td): estimated from the
// packed input before the call, refused above the cap. The estimate
// is held high on purpose: a call that comes in under it is a call
// that was safe to make. Default USD 0.25 for each reply; the host
// sets another with MF_SEAT_REPLY_CAP_USD.
import { uncappedNow } from './claude-uncapped.mjs';

export const DEFAULT_SEAT_CAP_USD = 0.25;
/** USD per million input tokens written to the cache (measured on a
 * cold call of Sonnet: USD 0.0816 for 20,383 tokens = 4.0), and per
 * million output tokens, by model. A warm call reads the cache and
 * costs a fifth of this: the estimate is the cold one, the worst. */
const PRICE = { sonnet: { write: 4.0, out: 15 }, haiku: { write: 1.4,
  out: 5 }, opus: { write: 10, out: 25 } };
/** What the command itself carries on a lean call (measured: 4,239
 * tokens), and the longest reply a seat is asked for (the measured
 * replies were 260 to 280 tokens, English and Arabic together). */
const OVERHEAD_TOKENS = 4300;
const OUT_TOKENS = 600;
/** What one picture sent to a judge may cost, in tokens: measured on
 * the app's own screenshots at 860 to 1,910 tokens each (the tall ones
 * most), with room (docs/verification/w-s9-picture-tokens.txt). */
export const PICTURE_TOKENS = 2500;
/** Characters to a token of the door's rules and a message (measured:
 * 43,342 characters, 20,385 tokens in all, so 2.67). */
const CHARS_PER_TOKEN = 2.6;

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

/** Why a seat draft may not be made, or null. These caps follow the
 * owner's no-cap rule (LEDGER 4nd): while org/claude-uncapped.json says
 * Claude runs uncapped they do not apply; a run's own budget (usage.mjs)
 * does, either way. `opts.uncapped` overrides the file (tests). */
export function seatCostProblem(alias, system, task, cap = seatCapUsd(),
  pictures = 0, opts = {}) {
  if (opts.uncapped ?? uncappedNow()) return null;
  const e = estimateSeatUsd(alias, system, task, pictures);
  return e > cap + 1e-9
    ? `this call may cost up to USD ${e.toFixed(4)}; the cap is USD `
      + cap.toFixed(2) : null;
}
