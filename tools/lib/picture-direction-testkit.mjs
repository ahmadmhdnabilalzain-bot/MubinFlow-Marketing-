// A test's stand-in for the creative director (USD 0): the two answers of
// a direction, and a filed direction made of two real studies.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASPECTS, studies, studySha }
  from './picture-direction-check.mjs';

const FILES = path.join(path.dirname(fileURLToPath(import.meta.url)), '..',
  'fixtures', 'reason');
const link = (name, quote) => ({ file: path.join(FILES, `${name}.md`),
  quote });

/** A filed reason of a made-up corner table, judged by a stand-in. */
export const standReason = (judgedBy = 'stand-d1') => ({
  who: 'A couple who moved into a narrow flat last month',
  thinksNow: 'No table will fit that corner, so why measure it',
  mustChange: 'They see one that fits their exact width',
  strategy: link('strategy', 'they cannot picture a table in a room'),
  pillar: link('pillar', 'Show each piece fitted to a real narrow room'),
  scenario: link('scenario', 'dinner is still eaten on the sofa'),
  words: link('words', 'Your corner is 110 centimetres.'),
  ideas: ['the tape still on the floor', 'the sofa dinner tray',
    'the open table in the corner'].map((idea) => ({ idea,
    why: 'weighed against the buyer\'s own day' })),
  chosen: 0, whySo: 'The tape is the doubt the caption answers',
  seen: 'Their feed, between two posts of friends',
  next: 'They measure their own corner and send the width',
  judged: { passed: true, callId: judgedBy, why: 'its own buyer' },
});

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
  reason: standReason(),
  opened: ids().map((id) => ({ id, sha: studySha(studies().get(id)) })),
});

/** A stand-in seat's answer to a director's question, with its call id. */
export const directorSays = (q) => ({ text: answerDirector(q.task),
  callId: DIRECTOR_CALLS[q.task.includes('to open whole') ? 0 : 1],
  costUsd: 0 });
