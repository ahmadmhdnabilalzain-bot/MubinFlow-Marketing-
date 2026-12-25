// What the creative director's judge of a picture step scores by, given
// in full in the task (LEDGER 5dt): the floor's picture points, the
// owner's bans a judge carries, the signed concept and the client's own
// words and wishes. No page of the old pool. A judge with one of these
// missing is refused aloud; it never judges by a paper it does not hold.
import { register } from 'tsx/esm/api';
import { conceptOf } from './concept-of.mjs';
import { isFilmName } from './motion-crops.mjs';
import { intakeOf, orderContext } from './order-context.mjs';
import { judgeCriteria, judgeText } from './ui-bans.mjs';

register();
const c = await import('../../packages/contract/src/index.ts');

export class JudgeBasisMissing extends Error {
  constructor(what) {
    super(`the judge is not asked: it has no ${what.join(' and no ')}`);
    this.name = 'JudgeBasisMissing';
  }
}

/** The points judged: what a picture can show; a film moves too. */
export const pointsFor = (files) => [...c.MARKETING_FLOOR_PICTURE_POINTS,
  ...files.some(isFilmName) ? ['motion'] : []];

/** The judge's basis as text, or JudgeBasisMissing. */
export function judgeBasis(order, files) {
  const concept = conceptOf(order);
  const missing = [
    ...concept ? [] : ['signed concept'],
    ...intakeOf(order).brief ? []
      : ['client\'s own words (the signed brief)'],
    ...judgeCriteria('picture').items.length ? []
      : ['list of the owner\'s bans'],
  ];
  if (missing.length) throw new JudgeBasisMissing(missing);
  return [
    `Judge each of these points and name each: ${pointsFor(files)
      .join(', ')}.`,
    'Anything on the owner\'s lists of bans, given in your rules, fails',
    'the work.', judgeText(['picture']),
    `Signed concept: ${JSON.stringify(concept)}`,
    'The client\'s own words and wishes:', orderContext(order),
  ].join('\n');
}
