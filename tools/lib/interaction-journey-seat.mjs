// The journeys' stand-in agent for the planning calls, answering as a
// real one must: a choice from the real index, moves with figures that
// the opened studies hold, and the four moments. No call leaves.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './actions.mjs';
import { entries } from './interaction-index.mjs';
import { planOf, selectionOf } from './interaction-testkit.mjs';
import { MOMENTS } from './opening-moments.mjs';
import { SONNET }
  from './claude-pair.mjs';

const IDS = ['kpr', 'seed'];
const figureOf = (id) => /\d+(?:\.\d+)? s\b/.exec(fs.readFileSync(path.join(
  ROOT, 'skills/taste/library/websites', `${id}.md`), 'utf8'))[0];
const move = (id) => ({ study: id, figures: [figureOf(id)],
  move: 'one calm reveal that the visitor sets going', where: 'the opening' });
const moment = () => ({ does: 'the picture settles gently into place',
  phone: 'the same on a tap', reduced: 'it stands still', study: IDS[1],
  figure: figureOf(IDS[1]) });

// the verdict is in words, as the task asks: the talk's yes is read there
const REVIEWED = { score: 95, adjustments: [],
  words: 'It holds as planned; I have nothing to add.' };

const ANSWERS = [
  ['Before any technique', () => ({ feel: 'warm', do: ['look closer'] })],
  ['Choose by meaning', () => selectionOf(entries())],
  ['Plan the live 3D', () => planOf()],
  ['From the index of studied', () => ({ open: IDS.map((id) => ({ id,
    why: 'it teaches a calm reveal' })) })],
  ['State what you take', () => ({ taken: IDS.map(move) })],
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
