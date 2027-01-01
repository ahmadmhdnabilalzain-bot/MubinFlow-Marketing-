// The cards-review talks (org/talk-channels.json): the ranking seat's
// note on a card, the writer's adjustment, and only the ranker's own
// score of the adjusted card confirms. One adjust run and one score serve
// every card still open in a round.
import { owedCheck } from './talk-asker.mjs';
import { saidSettled } from './talk-said.mjs';
import { saidWords } from './strict-answer.mjs';
import path from 'node:path';
import { keptRefused } from './lift-gate.mjs';
import { atHome } from './talk-home.mjs';
import { ruledText } from './talk-state.mjs';
import { KEEP } from './concept-select.mjs';
import { batched, doorSeats, settleSoFar, TalkWaits, wasRuled }
  from './talk-seats.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { withUsage } from './usage.mjs';
import { holds } from './talk-say.mjs';
import { jobHome } from './job-home.mjs';

const RANKER = 'graphic-designer';
const RULING = ' stands true: the card is shown; stands false: it '
  + 'cannot stay as it is and its writer reworks it once.';
const GONE = (note) => 'You ranked a card and noted: ' + note + '\nIts '
  + 'writer\'s adjustment was refused by the code gates, so it is out. '
  + 'Answer one JSON object: {"settled":true|false,"words":"…"}. '
  + holds('approval', 'question');

const door = (d) => ({ agent, ...q }) => withUsage({ job: d.job,
  step: 'concept-talk', role: agent, service: 'website',
  root: d.jobsRoot }, () => d.ask({ ...q, step: 'review' }));

/** The seats of a card talk, for who takes one up again. */
export const cardSeats = (d) => doorSeats(door(d), RULING);

/** The cards as they stand, mended and scored together each round. */
function table(state, { adjust, score }) {
  return batched(async (items) => {
    const notes = new Map(items);
    const out = await adjust([...state.card.values()].filter((c) =>
      !state.gone.has(c.id) || notes.has(c.id)), notes);
    for (const id of notes.keys()) {
      const now = out.find((c) => c.id === id);
      state.gone[now ? 'delete' : 'add'](id);
      if (now) state.card.set(id, now);
    }
    // a card already passed keeps its place and score
    state.got = await score([...state.card.values()].filter((c) =>
      !state.gone.has(c.id)), new Map(passed(state).filter((x) =>
      !notes.has(x.card.id)).map((x) => [x.card.id,
      { total: x.total, scores: x.scores }])));
  });
}

/** Every card at the pass mark, those past the cut too. */
const passed = (state) => [...state.got.kept, ...(state.got.spare ?? [])];

const scoreless = (state, id) => !passed(state).map((x) => x.card.id)
  .concat(state.got.below.map((x) => x.id)).includes(id);

/** Why a card does not pass as it stands; an unscored card does not. */
function faultsOf(state, id) {
  if (state.gone.has(id)) return ['refused by the gates'];
  if (scoreless(state, id)) return ['the ranker did not score it'];
  return state.got.below.find((x) => x.id === id)?.faults ?? [];
}

/** The talk `key` on file from the step's last run, where its work still
 * waits to be read: it goes on with its silences, not from the start. */
export function takeUp(d, talks, key) {
  const was = d.filed?.find((t) => t.id === key && owedCheck(t));
  if (!was || talks.some((t) => t.id === key)) return undefined;
  talks.push(structuredClone(was));
  return was;
}

/** One card's talk, run to its confirmation. */
async function talkOn(at, id, note) {
  const { state, mend, d, talks } = at;
  const was = takeUp(d, talks, `${d.job}/card-${id}`);
  // the same rework again, from the journal: nothing is bought twice
  if (was) await mend([id, `Ruling to follow: ${ruledText(was)}`]);
  const card = () => state.card.get(id);
  // the writer's side is the card as it wrote it
  const answer = () => JSON.stringify(card());
  const role = d.writerOf(card()).role;
  const up = doorSeats(door(d), RULING);
  return settleSoFar(talks, { id: `${d.job}/card-${id}`,
    channel: 'cards-review', save: () => d.saveTalks?.(talks),
    opener: RANKER, answerer: role, about: note, handed: answer(),
    material: answer,
    read: async (t) => {
      if (state.gone.has(id)) {
        return saidSettled(t, RANKER, async (why) => (await door(d)({
          agent: RANKER, model: d.models.cd,
          system: 'You ranked concept cards. Answer JSON only.',
          task: `${GONE(note)}${why}` })).text);
      }
      // no score is no reading: the talk waits, open, and holds the step
      if (scoreless(state, id)) {
        throw new TalkWaits('the ranker did not score it');
      }
      const low = state.got.below.find((x) => x.id === id);
      // below the mark, the ranker says its own no to every fault
      if (low) {
        return { settled: false, words: await up.holds(t, low.faults) };
      }
      // its yes or no came with the scores; without words it is asked
      const own = passed(state).find((x) => x.card.id === id).scores
        ?.confirmation;
      return typeof own?.confirmed === 'boolean' && saidWords(own.words)
        ? { settled: own.confirmed, words: own.words } : up.reread(t);
    },
    again: async (words) => {
      await mend([id, words]);
      return { event: answer() };
    },
    ...up,
    // ruled against: the writer reworks the card once under the ruling,
    // and the ranker reads the reworked card itself
    act: checked(onNewWork(() => [card(), state.gone.has(id)],
      async (order) => {
        await mend([id, `Ruling to follow: ${order}`]);
        return answer();
      }, { free: true }), (t, said) => askerCheck(t,
      async (task) => (await door(d)({ agent: RANKER, model: d.models.cd,
        system: 'You ranked concept cards. Answer JSON only.', task })).text,
      { work: answer(), said })) });
}

/** The talks' rows go to the job's folder, where the run has one. */
export const atJob = (talks, d) => (d.jobsRoot && d.job ? atHome(talks,
  { file: path.join(jobHome(d.jobsRoot, d.job), 'held.json'),
    job: d.job }) : talks);

/** Talks over every noted card. `tools`: adjust(cards, notes) -> cards,
 * score(cards, prior) -> { kept, below }. `first`: the cards and score
 * after the first adjustment. Resolves with { kept, dropped }. */
export async function talkCards(ranked, notes, first, tools, d, talks) {
  const state = { card: new Map(ranked.map((x) => [x.card.id, x.card])),
    gone: new Set(), got: first.got };
  for (const c of ranked.map((x) => x.card)) {
    const now = first.cards.find((n) => n.id === c.id);
    if (now) state.card.set(c.id, now);
    else state.gone.add(c.id);
  }
  atJob(talks, d);
  const at = { state, mend: table(state, tools), d, talks };
  await Promise.all([...notes].map(([id, note]) => talkOn(at, id, note)));
  const kept = [];
  const dropped = [];
  for (const x of ranked) {
    const id = x.card.id;
    const talk = talks.find((t) => t.id === `${d.job}/card-${id}`);
    const ruling = wasRuled(talk)
      && ruledText(talk);
    const faults = faultsOf(state, id);
    // a ruling settles the ranker's judgement: never a gate's refusal,
    // nor a card nobody scored
    const kept0 = faults.length && talk && keptRefused(talk,
      { dir: d.jobsRoot && jobHome(d.jobsRoot, d.job), job: d.job });
    const accepted = !kept0 && !state.gone.has(id) && !scoreless(state, id)
      && (!ruling || talk.stands === true || Boolean(talk.acted))
      && (ruling && talk.stands === true || !faults.length);
    if (accepted) {
      const scored = passed(state).find((k) => k.card.id === id);
      kept.push({ ...x, ...scored, card: state.card.get(id) });
    } else {
      dropped.push({ id, faults: faults.length ? faults : [ruling],
        draft: state.card.get(id) });
    }
  }
  // only the top ones go on, as the ranking itself keeps them
  return { kept: kept.sort((a, b) => b.total - a.total).slice(0, KEEP),
    dropped };
}
