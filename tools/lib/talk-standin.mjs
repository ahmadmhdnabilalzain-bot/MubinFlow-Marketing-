// A stand-in seat: it answers each call of a talk in the form asked, with
// its one line.
import { TALK_FORM } from './gen-loop-talk.mjs';
import { had } from './had-testkit.mjs';
import { FORM } from './talk-say.mjs';
import { HOLDS } from './talk-seats.mjs';

/** A stand-in's no: its line against every point it was handed. */
export const noes = (task, line) => [...task.split('--- the points ---')[1]
  .matchAll(/^(\d+)\. /gm)].map((m) => `${m[1]}. ${line}`).join('\n');

export const standinSeat = (line) => async (_, task) => {
  if (task.startsWith(FORM.confirm)) {
    return JSON.stringify({ settled: true, words: line });
  }
  if (task.startsWith(TALK_FORM.rule)) {
    return JSON.stringify({ stands: false, words: line });
  }
  if (task.startsWith(HOLDS)) return noes(task, line);
  return task.startsWith(TALK_FORM.have) ? had(line) : line;
};
