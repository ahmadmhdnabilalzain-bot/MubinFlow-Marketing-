// A stand-in seat: asked to confirm it says yes in the set form, asked
// anything else it says its one line.
import { had } from './had-testkit.mjs';
import { TALK_FORM } from './gen-loop-talk.mjs';
import { FORM } from './talk-say.mjs';

export const standinSeat = (line) => async (_, task) => {
  if (task.startsWith(TALK_FORM.have)) return had(line);
  return [TALK_FORM.confirm, FORM.confirm].some((f) => task.startsWith(f))
    ? JSON.stringify({ settled: true, words: line }) : line;
};
