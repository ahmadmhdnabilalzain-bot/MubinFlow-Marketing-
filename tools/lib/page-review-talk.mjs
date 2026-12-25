// The page-review channel (org/talk-channels.json): a page the reviewer
// refused is a talk with the maker of the site. The maker answers with
// the next build; the reviewer's own verdict on that build confirms or
// asks again. No build, no answer: the talk stays open.
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { fileHeld } from './held-file.mjs';
import { settle, talkProblems, unsettled } from './talks.mjs';
import { talkSystem } from './talk-system.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const REVIEWER = 'creative-director';
const MAKER = 'web-developer';

const pageTalks = (order) => list(order.talks)
  .filter((t) => t.channel === 'page-review');

/** Why a page's talk still holds the order; [] when none does. */
export const pageTalkProblems = (order) => talkProblems(pageTalks(order));

/** The review already made of this build while its talk waits, so an
 * unchanged build is never judged again. */
export function waitingReview(order, stamp) {
  if (pageTalkProblems(order).length === 0) return undefined;
  return list(order.pageReviews).findLast((r) => r.record === stamp);
}

/** Moves the page's talk by the review `seen` of one build; returns the
 * ruling when the talk went up. `ask(role, q)`: one metered seat call. */
export async function pageTalk({ file, jobNumber }, seen, ask) {
  const order = readOrder(file);
  const talks = list(order.talks);
  const at = talks.findIndex((t) => t.channel === 'page-review'
    && unsettled(t));
  if (at < 0 && seen.outcome === 'pass') return undefined;
  // bracketed, so build 1 is never found inside build 11
  const stamp = `[build ${seen.record}]`;
  const id = at >= 0 ? talks[at].id
    : `page-review:${jobNumber}:${pageTalks(order).length + 1}`;
  const said = async (role, move, task) => (await ask(role, { step: move,
    system: talkSystem(role, move), task, files: [] })).text;
  const talk = await settle(talks, {
    id, channel: 'page-review', opener: REVIEWER, answerer: MAKER,
    // which build it was is a fact of the code; the words are the reviewer's
    about: list(seen.returns).join(' | '), fact: stamp,
    read: () => ({ settled: seen.outcome === 'pass', words: seen.words }),
    again: (_open, t) => (t.turns.some((x) => x.text.includes(stamp)) ? null
      : { event: `New ${stamp}.` }),
    rule: (t) => said(t.ruler, 'rule', JSON.stringify(t.turns)),
    have: (who, t) => said(who, 'have', `--- the ruling ---\n${t.answer}`),
    save: () => writeOrder(file, { ...readOrder(file), talks }),
  });
  if (talk.stands === false) {
    fileHeld(file, { order: jobNumber, matter: talk.id, seat: MAKER,
      why: `the page is held: ${talk.ruler} ruled it does not stand` });
  }
  return talk.turns.find((x) => x.kind === 'ruling')?.text;
}
