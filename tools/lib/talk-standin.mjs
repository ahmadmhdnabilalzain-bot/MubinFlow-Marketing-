// A stand-in seat: asked to confirm it says yes in the set form, asked
// anything else it says its one line.
import { TALK_FORM } from './gen-loop-talk.mjs';

export const standinSeat = (line) => async (_, task) => (task
  .startsWith(TALK_FORM.confirm)
  ? JSON.stringify({ settled: true, words: line }) : line);
