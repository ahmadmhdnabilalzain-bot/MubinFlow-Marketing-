// The journeys' stand-in agent for the planning calls, answering as a
// real one must: a plan and the four moments on the cases it was given,
// with figures those cases hold. No call leaves.
import { caseSites, caseText } from './clean-door.mjs';
import { planOf, OPENED } from './interaction-testkit.mjs';
import { MOMENTS } from './opening-moments.mjs';

const figureOf = (id) => /\d+(?:\.\d+)? s\b/.exec(caseText(id))?.[0];
const moment = () => {
  const study = caseSites().find(figureOf);
  return { does: 'the picture settles gently into place',
    phone: 'the same on a tap', reduced: 'it stands still', study,
    figure: figureOf(study) };
};

const ANSWERS = [
  ['Before anything is named', () => ({ feel: 'warm', do: ['look closer'] })],
  ['Plan the live 3D', () => planOf()],
  ['Name the four moments', () => ({ moments: Object.fromEntries(MOMENTS
    .map((m) => [m, moment()])) })],
  ['You did not write this module', () => ({ score: 95, adjustments: [] })],
  ['You did not write this plan', () => ({ score: 95, adjustments: [] })],
];

/** The answer to a planning task, or null for any other. */
export function planningSaid({ task }) {
  const hit = ANSWERS.find(([name]) => task.includes(name));
  const said = hit?.[1]();
  const study = said?.moments?.arrival.study;
  return hit ? { text: JSON.stringify(said), costUsd: 0,
    model: 'claude-sonnet-5-6', opened: study ? [...OPENED, study]
      : OPENED } : null;
}
