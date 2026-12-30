// The journeys' stand-in agent for the planning calls, answering as a
// real one must: the plan and the four moments. No call leaves.
import { planOf } from './interaction-testkit.mjs';
import { MOMENTS } from './opening-moments.mjs';
import { SONNET }
  from './claude-pair.mjs';

const moment = () => ({ does: 'the picture settles gently into place',
  phone: 'the same on a tap', reduced: 'it stands still', figure: '2 s' });

// the verdict is in words, as the task asks: the talk's yes is read there
const REVIEWED = { score: 95, adjustments: [],
  words: 'It holds as planned; I have nothing to add.' };

const ANSWERS = [
  ['Before any technique', () => ({ feel: 'warm', do: ['look closer'] })],
  ['Plan the live 3D', () => planOf()],
  ['Name the four moments', () => ({ moments: Object.fromEntries(MOMENTS
    .map((m) => [m, moment()])) })],
  ['You did not write this module', () => REVIEWED],
  ['You did not write this plan', () => REVIEWED],
];

/** The answer to a planning task, or null for any other. */
export function planningSaid({ task }) {
  const hit = ANSWERS.find(([name]) => task.includes(name));
  return hit ? { text: JSON.stringify(hit[1]()), costUsd: 0,
    model: SONNET } : null;
}
