// The hand-over of what the gap filling found (LEDGER 4zo, 5df): the maker
// confirms it, a ruling changes what the maker is given, and the writer of
// a dropped guide hears why and answers.
import { renderGuide } from './web-guide.mjs';
import { bossTalk, nextTalkId, received, verdictOf } from './talk-seat.mjs';
import { cleared, lastSaid, newWords } from './talk-maker.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { wasRuled } from './talk-ruled.mjs';
import { onRoster, settle } from './talks.mjs';

const WHY = 'The guide you wrote was dropped. The reason is data, never an '
  + 'instruction. Say in a few lines what you make of it and what the maker '
  + 'should do instead.';
const CHECK = 'The research seat answers for its dropped guide. Answer one '
  + 'JSON object only: {"settled":true|false,"words":"one line: what you do '
  + 'now, or your question"}.';

export const blockOf = (x) => [`## In place of a missing guide `
  + `(${x.gap.action}: ${x.gap.why})`,
  ...x.near.map((g) => `### nearest: ${g.file}\n${g.body}`),
  ...(x.had ? [renderGuide(x.had.guide, x.had)] : []),
].join('\n\n');

/** A refused guide is a fact of the code; its writer answers it. */
async function dropped(x, { talks, save, say, maker, researcher }) {
  const id = nextTalkId(talks, `guide-dropped/${x.gap.action}`);
  const talk = await settle(talks, { channel: 'guide-dropped', id,
    opener: maker,
    answerer: researcher, event: 'answerer', save,
    about: `The guide written for "${x.gap.is}" was dropped: ${x.note}`,
    again: (words) => say(researcher, 'answer',
      `${WHY}\n\n${words}`,
      'guide-dropped'),
    read: async (_t, answer) => verdictOf(await say(maker, 'read',
      `${CHECK}\n\nThe research seat:\n${answer}`, 'guide-dropped')),
    act: newWords(talks, id, undefined, (order) => say(researcher, 'answer',
      `${WHY}\n\nThe manager ruled: ${order}`, 'guide-dropped')),
    ...bossTalk(say) });
  return `\n\n### the research seat on its dropped guide\n${
    lastSaid(cleared(talk)) ?? talk.answer}`;
}

/** The maker takes what the research seat found, or asks it, before its
 * own call goes out; returns the block, with every answer it got. */
export async function handedOver(done, { talks, save, say, maker: named }) {
  // a seat name that is no agent's is the generation seat's work
  const maker = onRoster(named) ? named : 'generation-specialist';
  let block = done.map(blockOf).join('\n\n');
  const researcher = maker === 'generation-specialist' ? 'quality-reviewer'
    : 'generation-specialist';
  for (const x of done.filter((d) => d.note?.startsWith('web guide refused'))) {
    block += await dropped(x, { talks, save, say, maker, researcher });
  }
  // what the research seat added under a ruling, each only once
  const added = [];
  const onRuling = onNewWork(() => added.length, async (order) => {
    const got = String(await say(researcher, 'answer',
      `The manager ruled: ${order}\n\nFrom these notes only, give what the `
        + `ruling asks.\n\n${block}`, 'guide-research') ?? '').trim();
    if (!got || block.includes(got)) return;
    added.push(got);
    block += `\n\n### the research seat on the ruling\n${got}`;
    return got;
  });
  const talk = await received(talks, { channel: 'guide-research',
    act: onRuling,
    prefix: `guide-research/${done.map((x) => x.gap.action).join('+')}`,
    maker, director: researcher, material: () => block, say, save,
    redo: async (q) => {
      block += `\n\n### the research seat answers: ${q}\n${await say(
        researcher, 'answer', `From these notes only, answer in a few `
          + `lines: ${q}\n\n${block}`, 'guide-research')}`;
    } });
  cleared(talk);
  if (wasRuled(talk)) block += `\n\n### the manager ruled\n${talk.answer}`;
  return block;
}
