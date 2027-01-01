// The picture-judge talk of a concept preview (org/talk-channels.json):
// the director's judge refuses a picture, the prompt writer makes it
// again, and only the judge's own reading of the new one confirms. One
// still refused when its remakes are spent gets the writer's last answer,
// and after three rounds the manager above both rules.
import { acted, sameWork } from './talk-outcome.mjs';
import { atHome } from './talk-home.mjs';
import { ruledText } from './talk-state.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { agentSeat, doorSeats, filedAs, laterAnswer, metByWork, settleSoFar,
  talkFor,
  spokeOf,
  talksAt, talksUnder, versionTag, wasRuled } from './talk-seats.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { owedCheck } from './talk-asker.mjs';
import { keepJson, LATER, readKept, settle } from './talks.mjs';
import { standRow } from './floor-hold.mjs';
import { holds } from './talk-say.mjs';
import { askOrSilent } from './talk-ask.mjs';
import { stays, unfinished } from './talk-unfinished.mjs';

const JUDGE = 'creative-director';
const MAKER = 'generation-specialist';
const RULING = ' A picture below the floor is never used, whatever you '
  + 'rule: say what is made in its place.';

const spentAsk = (refused) => `The creative director holds: ${refused}\n`
  + 'Event: your remakes are spent, no further picture is made. '
  + holds('answer');

/** The manager's words where the talk was ruled; the run acts on it. */
const rulingOf = (t) => (wasRuled(t)
  ? ruledText(t) : undefined);

/** The floor-judge talk kept in the concept's folder that still holds it. */
const floorHeld = (dir) => fs.readdirSync(dir)
  .filter((f) => /^talk-.*\.json$/.test(f))
  .map((f) => readKept(path.join(dir, f), undefined))
  .find((t) => t && stays(t));

/** The floor's row, made from the talk on file: a run that died before it
 * was filed leaves none, so every run that finds the talk sees to it. */
function floorRow({ dir, job, concept, orderFile, root }, talk) {
  const out = path.join(dir, `${concept}.held-verdict.json`);
  keepJson(out, { jobNumber: job, orderFile, talk });
  standRow({ out, job, root, kind: 'pictures', subject: concept }, talk);
}

/** `dir`: the concept's folder; `ask`: the seats' metered door. */
export function previewTalk({ dir, job, concept, ask, orderFile, root: at,
  refused: work, note: added, room = () => false }) {
  const file = path.join(dir, 'talks.json');
  const store = talksAt(file);
  atHome(store.talks, { file, job });
  const root = `${job}/preview-${concept}`;
  const door = (q) => ask({ ...q, step: 'review' });
  const seats = doorSeats(door, RULING);
  // the writer's own words on being told no further picture is made
  const lastWords = async (refused, no) => {
    const { model, system } = await agentSeat(MAKER);
    return door({ channel: 'picture-judge', agent: MAKER, model, system,
      task: `${spentAsk(refused)}${no ? `\n\n${no.text}` : ''}`,
      ...(no ? { files: no.files } : {}) });
  };
  const judges = async (task) => {
    const { model, system } = await agentSeat(JUDGE);
    return (await door({ channel: 'picture-judge', agent: JUDGE, model,
      system, task })).text;
  };
  // while a paid try is left the new picture is what follows the ruling;
  // with none, the writer says what is made in its place, and the
  // director's own yes on those words meets the ruling
  const written = Object.assign(async (order, t) => {
    if (room()) return LATER;
    const said = await lastWords(`The ruling, which you follow: ${order}`,
      work?.());
    const words = said.text.trim();
    if (!words || t.turns.some((x) => x.text === words)) {
      return sameWork('');
    }
    // the talk ends saying so: nothing was drawn to the ruling
    return acted({ event: 'No picture was made: no paid try is left. '
      + 'The refused picture is used nowhere.', words });
  }, { counted: true });
  // the words are kept on the talk until the director has read them
  const act = checked(written, (t, words) => askerCheck(t, judges,
    { ruling: ruledText(t), words }, store.save));
  // the last picture read in this run; after a restart that is said
  let last = 'No picture was read in this run: the talk holds its verdicts.';
  const spec = (id, about) => ({ id, channel: 'picture-judge',
    // words not yet read are what the manager reads in the director's place
    material: () => owedCheck(store.talks.find((t) => t.id === id) ?? {
      turns: [] })?.made.words ?? last,
    opener: JUDGE, answerer: MAKER, about, save: store.save, act,
    ...seats, handedOver: true });
  return {
    /** Why nothing is bought or judged for the concept: a talk on it, this
     * one or the floor judge's, is held. Else undefined. */
    async holds() {
      const floor = floorHeld(dir);
      if (floor) {
        floorRow({ dir, job, concept, orderFile, root: at }, floor);
      }
      // both sorts are looked at, so each held talk has its row
      const own = await this.unended();
      return floor ? `the floor talk is held: ${stays(floor)}` : own;
    },
    /** A talk ruled and not settled by both holds the concept: the owed
     * yes is asked and its row filed beside the talk (the run rewrites
     * the order file, never this folder). Why it is held, else undefined. */
    async unended() {
      try {
        await unfinished({ talks: store.talks, save: store.save, dir,
          order: job,
          matter: `the preview of concept ${concept}${added?.() ?? ''}`,
          of: (x) => x.id.split('#')[0] === root, rule: seats.rule,
          have: seats.have });
      } catch (e) {
        if (e.name !== 'TalkHeld') throw e;
        return e.message;
      }
      return undefined;
    },
    /** The judge's verdict on one picture: `judged`, its own answers,
     * its turn; `plain`: why code says it fell, an event. `prompt`: the
     * writer's words for it. */
    async heard({ bytes, round, passed, plain, judged, prompt }) {
      const version = `${round}-${createHash('sha256').update(bytes)
        .digest('hex')}`;
      last = { text: prompt ?? judged,
        files: [{ name: 'preview.png', bytes }] };
      if (passed) {
        await metByWork(store.talks, store.save,
          'New work came on the ruling: the creative director passed it.');
      }
      const { id, open } = talkFor(store.talks, root, version);
      if (passed && !open) return;
      // a picture the talk has spoken of, read again, says nothing new
      // once a later one is filed or the manager has ruled
      const had = store.talks.find((t) => t.id === id);
      const newest = had?.turns.findLast((x) => x.text.startsWith('[v '));
      if (newest && spokeOf(had, version) && (wasRuled(had)
        || !newest.text.startsWith(versionTag(version)))) {
        return rulingOf(had);
      }
      const fact = passed ? filedAs(version)
        : `${filedAs(version)} ${plain.join('; ')}`;
      return rulingOf(await settleSoFar(store.talks, {
        ...spec(id, open ? undefined : judged), fact,
        read: async () => ({ settled: passed, words: judged }),
        again: laterAnswer(version, undefined, prompt) }));
    },
    /** No more pictures will be made: the writer says so, the judge is
     * not content, and after three rounds the manager above both rules. */
    async giveUp() {
      const had = talksUnder(store.talks, root).at(-1);
      if (!had || (had.state === 'confirmed' && !owedCheck(had))) {
        return;
      }
      const refused = had.turns.findLast((x) => ['ask', 'again']
        .includes(x.kind)).text;
      return rulingOf(await settle(store.talks, {
        ...spec(had.id, had.question),
        again: (_, t) => askOrSilent(t, t.to,
          async () => (await lastWords(refused)).text,
          (x) => x?.trim() || undefined, store.save),
        read: async () => ({ settled: false, words: refused }) }));
    },
  };
}
