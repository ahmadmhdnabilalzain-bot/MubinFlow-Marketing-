// The models a judge seat ran on before the one org/runtime.json names
// now (LEDGER 4yr). A filed record keeps the model that made it and
// still holds; a new run takes the seat's model, never one of these.
// Named in tools/model-ids.test.mjs as a place for past models only.
import { servedAs } from './claude-ask.mjs';

export const PAST_SEATS = Object.freeze({
  'creative-director': ['claude-opus-5-5'],
  // 5dh moved the strategist to Opus
  'marketing-strategist': ['claude-sonnet-5-5', 'claude-sonnet-5-6'],
});

/** Whether `model` may have made a filed record of `seat`: the seat's
 * model, one it had before, or a newer release the provider served for
 * it (claude-ask servedAs accepts that answer, so its record holds). */
export const seatRecordHolds = (model, seat, current) =>
  typeof model === 'string' && model !== ''
  && (model === current || (PAST_SEATS[seat] ?? []).includes(model)
    || servedAs(current, [model]) === model);
