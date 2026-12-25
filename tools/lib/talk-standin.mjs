// A stand-in seat: it answers each call of a talk in the form asked, with
// its one line.
import { TALK_FORM } from './gen-loop-talk.mjs';
import { had } from './had-testkit.mjs';
import { FORM } from './talk-say.mjs';

export const standinSeat = (line) => async (_, task) => {
  if (task.startsWith(FORM.confirm)) {
    return JSON.stringify({ settled: true, words: line });
  }
  if (task.startsWith(TALK_FORM.rule)) {
    return JSON.stringify({ stands: false, words: line });
  }
  return task.startsWith(TALK_FORM.have) ? had(line) : line;
};
