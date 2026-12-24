// A test's stand-in for the creative director (USD 0): the two answers of
// a direction, and a filed direction made of two real studies.
import { ASPECTS, studies, studySha }
  from './picture-direction-check.mjs';

export const DIRECTOR_CALLS = ['stand-d1', 'stand-d2'];
const ids = () => [...studies().keys()].slice(0, 2);

const written = (opened, leading) => ({
  idea: 'The chair is shown at the minute its owner has just left it',
  why: 'A customer sees the chair already part of a home like theirs',
  ordinary: 'A lone chair against a plain wall, lit flat',
  differs: 'Ours shows the trace of use and one low source of light',
  takes: [{ idea: 'the chair just left, a shawl still on its arm' },
    { idea: 'the joint of the arm under a working hand' }]
    .slice(0, leading ? 2 : 1),
  moves: Object.fromEntries(ASPECTS.map((a, n) => [a, {
    study: opened[n % 2], move: `one exact move for ${a} of the picture` }])),
});

/** The director's answer to the open task or the direct task. */
export function answerDirector(task) {
  if (task.includes('to open whole')) {
    return JSON.stringify({ open: ids().map((id) => ({ id, why: 'fits' })) });
  }
  const opened = /Opened: (.*)/.exec(task)[1].split(', ');
  return JSON.stringify(written(opened, task.includes('two takes')));
}

/** A filed direction; its calls are `DIRECTOR_CALLS`. */
export const standDirection = (leading = false) => ({
  ...written(ids(), leading), leading, calls: DIRECTOR_CALLS,
  opened: ids().map((id) => ({ id, sha: studySha(studies().get(id)) })),
});

/** A stand-in seat's answer to a director's question, with its call id. */
export const directorSays = (q) => ({ text: answerDirector(q.task),
  callId: DIRECTOR_CALLS[q.task.includes('to open whole') ? 0 : 1],
  costUsd: 0 });
