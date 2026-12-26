// The picture-judge talk (org/talk-channels.json): the director refused a
// made picture step, the maker makes it again, and only the director's own
// reading of the new version confirms. The talk is kept on the order.
import { fileWork } from './ruling-case.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { unsettled, waits } from './talk-state.mjs';
import { docsDir, readOrder } from './card-record.mjs';
import { writeOrderFile } from './hand-edit.mjs';
import { jsonOf } from './gen-loop-record.mjs';
import { stampTalk } from './media-talk.mjs';
import { composeStep, fileComposed, isComposed }
  from './picture-composed.mjs';
import { failedTries, onNewWork } from './talk-ruling.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { agentSeat, doorSeats, filedAs, laterAnswer, settleSoFar,
  talkFor, talksUnder } from './talk-seats.mjs';
import { settle, talkProblems } from './talks.mjs';
import { fileHeld } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { openRows } from './held-rows.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { withUsage } from './usage.mjs';
import { holds } from './talk-say.mjs';

const SIGNER = 'creative-director';
const RULING = ' stands true: the picture is used; stands false: the '
  + 'step is made without it).';

export const talkId = (step) => `${step}/picture`;
export const talksOf = (order, step) => talksUnder(order.talks,
  talkId(step));

/** The order's talks, and how they are saved back onto it. */
function onOrder(file) {
  const talks = readOrder(file).talks ?? [];
  return { talks, save: () => writeOrderFile(file,
    { ...readOrder(file), talks }) };
}

/** The seats' door, metered under the job like the review itself. */
const door = ({ step, jobNumber, deps }, order) => ({ agent, ...q }) =>
  withUsage({ actions: ['judge:picture-person'], job: jobNumber,
    step: `${step}-talk`, role: agent, service: 'website',
    root: deps.jobsRoot, spend: order.spend },
  () => deps.ask({ ...q, step: 'review' }));

/** The files the flow files for a step it composes. */
async function filing(file, step, flow) {
  const { fileRemade } = await import('./picture-remake.mjs');
  return (rec) => fileRemade(file, step, rec, flow, rec.round);
}

const composedNote = (file, step) => fs.readFileSync(path.join(
  docsDir(file), `${step}-composed.md`), 'utf8');

/** Ruled against: both paid takes are used, so the maker is told and says
 * what it does, code composes the step without the picture, and the one
 * who asked reads the composed piece. */
const ruledAway = ({ file, step, made, flow }, say, save) => checked(
  onNewWork(() => isComposed(file, step), async (order) => {
    const told = await say(made.role, 'The manager ruled that the picture '
      + `cannot stay: ${order}\nEvent: no further picture is bought; the `
      + 'step is composed without it. Say in full what you now do.');
    const refused = await fileComposed({ file, step,
      fileRemade: await filing(file, step, flow) }, [order]);
    if (refused) throw new Error(refused.message);
    return told;
  }, { free: true }), (t, said) => askerCheck(t, (task) => say(SIGNER, task),
    { work: composedNote(file, step), said }, save));

const held = (step, why) => ({ ok: false, code: 'not-connected',
  message: `${step}: held: ${why}` });
const refusal = (t) => t.turns.findLast((x) => x.refusal)?.text
  ?? failedTries(t);

/** After a reading of `version`: opens the talk on a refusal, and moves it
 * with the director's verdict once a new version has answered. Resolves
 * with the talk, or nothing where nothing was ever refused. */
export async function reviewTalk(ctx, { version, ok, points }) {
  const { file, step, made } = ctx;
  const store = onOrder(file);
  const { id, open } = talkFor(store.talks, talkId(step), version);
  if (ok && !open) return null;
  const said = points.join('; ');
  const drawn = made.files?.[0] && path.basename(made.files[0]);
  const ask = door(ctx, readOrder(file));
  const seats = { ...doorSeats(ask, RULING),
    act: ruledAway(ctx, sayer(ask, 'picture-judge'), store.save) };
  return settleSoFar(store.talks, { id,
    channel: 'picture-judge', opener: SIGNER, answerer: made.role,
    about: open ? undefined : said, fact: filedAs(version, drawn),
    material: () => fileWork(said || 'The picture as made.',
      ...made.files ?? []),
    save: store.save,
    read: async (t) => (ok && !said ? seats.reread(t)
      : { settled: ok, words: said }),
    again: laterAnswer(version, drawn), ...seats });
}

/** A ruled talk that does not yet let the step go on: the missing yes is
 * asked in its time, and one held row tells the Account Manager. */
export async function holdPicture(ctx, talk) {
  const { file, step, jobNumber } = ctx;
  const store = onOrder(file);
  let why;
  try {
    await unfinished({ talks: store.talks, save: store.save, file,
      order: jobNumber, matter: step, of: (t) => t.id === talk.id,
      ...doorSeats(door(ctx, readOrder(file)), RULING) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    why = e.message;
  }
  why ??= talkProblems([talk])[0] ?? `talk ${talk.id} is not confirmed`;
  if (!openRows(file, jobNumber).some((r) => r.matter === talk.id)) {
    fileHeld(file, heldRow({ order: jobNumber, matter: talk.id,
      seat: talk.to, why: `${step} is held: ${why}`,
      at: new Date().toISOString() }));
  }
  return held(step, why);
}

const COMPOSED_ASK = (points) => 'You asked for changes to a picture:\n'
  + `${points}\nThe picture is not used: the step is now composed without `
  + 'it, from the brand\'s type, marks and filed screens. Answer one JSON '
  + 'object: {"settled":true|false,"words":"…"}. '
  + holds('approval', 'change');

/** `say(agent, task)` -> what that seat answers, over the talk's door. */
const sayer = (ask, channel) => async (agent, task) => {
  const { model, system } = await agentSeat(agent);
  return (await ask({ channel, agent, model, system, task })).text;
};

/** The composition ends the step with no new reading of a picture, so the
 * director is asked once whether the open matter is settled by it. */
export async function composedTalk(ctx) {
  const { file, step, made } = ctx;
  const store = onOrder(file);
  const had = talksUnder(store.talks, talkId(step)).at(-1);
  // a ruling still to be acted on is taken up again, not passed over
  if (!had || (had.state === 'confirmed' && !waits(had))) return had;
  // a ruled composition its asker turned down holds; nothing is bought
  if (had.stands === false && failedTries(had)) {
    return holdPicture(ctx, had);
  }
  const ask = door(ctx, readOrder(file));
  const say = async (agent, task) => {
    const { model, system } = await agentSeat(agent);
    return (await ask({ channel: had.channel, agent, model, system, task }))
      .text;
  };
  const after = await settle(store.talks, { id: had.id,
    channel: had.channel,
    opener: had.asker, answerer: had.to, about: had.question,
    save: store.save,
    material: () => fileWork('The step composed without the picture.',
      ...made.files ?? []),
    read: async (t) => jsonOf(await say(SIGNER, COMPOSED_ASK(t.question)),
      'the director\'s word on the composition'),
    again: async (words) => say(made.role, `The creative director holds: ${
      words}\nEvent: the step is composed without the picture. ${
      holds('answer')}`),
    ...doorSeats(ask, RULING),
    act: (words) => {
      throw new Error(`picture-judge: ${step}: ruled against the composition`
        + `: ${words}`);
    } });
  return unsettled(after) ? holdPicture(ctx, after) : after;
}

/** The managing director's ruling ends the matter: the picture is used
 * and signed on it, or the step is made without it. */
export async function byRuling({ file, step, made, r, talk, sign, flow,
  jobNumber, deps }) {
  // composed by the ruled act already: only its sign-off is owed
  const ruling = talk.turns.find((x) => x.kind === 'ruling');
  if (talk.stands === false) {
    if (!talk.acted) {
      return holdPicture({ file, step, jobNumber, deps }, talk);
    }
    return composeStep({ file, step, sign,
      fileRemade: await filing(file, step, flow) }, [ruling.text]);
  }
  const out = path.join(docsDir(file), `${step}-ruling.md`);
  fs.writeFileSync(out, `VERDICT: approved\nVersion: ${r.version}\nRuled by `
    + `${ruling.by} after three readings: ${ruling.text}\n`);
  stampTalk(out, talk);
  const model = /^Model: (\S+)\s*$/m.exec(r.text)?.[1];
  return sign(made, { model, reviewFile: out });
}
