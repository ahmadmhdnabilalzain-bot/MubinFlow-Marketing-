// The picture-judge talk of a concept preview (org/talk-channels.json):
// the director's judge refuses a picture, the prompt writer makes it
// again, and only the judge's own reading of the new one confirms. One
// still refused when its remakes are spent gets the writer's last answer,
// and after three rounds the manager above both rules.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { agentSeat, doorSeats, laterAnswer, settleSoFar, talkFor, talksAt,
  talksUnder, versionTag } from './talk-seats.mjs';
import { settle } from './talks.mjs';

const JUDGE = 'creative-director';
const MAKER = 'generation-specialist';
const RULING = ' A picture below the floor is never used, whatever you '
  + 'rule: say what is made in its place.';

/** `dir`: the concept's folder; `ask`: the seats' metered door. */
export function previewTalk({ dir, job, concept, ask }) {
  const store = talksAt(path.join(dir, 'talks.json'));
  const root = `${job}/preview-${concept}`;
  const door = (q) => ask({ ...q, step: 'review' });
  const seats = doorSeats(door, RULING);
  // the writer's own words on being told no further picture is made
  const lastWords = async (refused) => {
    const { model, system } = await agentSeat(MAKER);
    return (await door({ channel: 'picture-judge', agent: MAKER, model,
      system, task: `The creative director holds: ${refused}\nEvent: your `
        + 'remakes are spent, no further picture is made. Answer in a few '
        + 'lines.' })).text;
  };
  const spec = (id, about) => ({ id, channel: 'picture-judge',
    opener: JUDGE, answerer: MAKER, about, save: store.save, ...seats,
    handedOver: true });
  return {
    /** The judge's verdict on one picture; `plain`: why it fell. */
    async heard({ bytes, round, passed, plain }) {
      const version = `${round}-${createHash('sha256').update(bytes)
        .digest('hex')}`;
      const { id, open } = talkFor(store.talks, root, version);
      if (passed && !open) return;
      const said = `${versionTag(version)} ${passed ? 'Passed.'
        : plain.join('; ')}`;
      await settleSoFar(store.talks, { ...spec(id, said),
        read: async () => ({ settled: passed, words: said }),
        again: laterAnswer(version) });
    },
    /** No more pictures will be made: the writer says so, the judge is
     * not content, and after three rounds the manager above both rules.
     * Resolves with the manager's words where it was ruled. */
    async giveUp() {
      const had = talksUnder(store.talks, root).at(-1);
      if (!had || had.state === 'confirmed') return;
      const refused = had.turns.findLast((x) => ['ask', 'again']
        .includes(x.kind)).text;
      const t = await settle(store.talks, { ...spec(had.id, had.question),
        again: () => lastWords(refused),
        read: async () => ({ settled: false, words: refused }) });
      return t.turns.findLast((x) => x.kind === 'ruling')?.text;
    },
  };
}
