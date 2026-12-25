// The picture-judge talk (org/talk-channels.json): the director refused a
// made picture step, the maker makes it again, and only the director's own
// reading of the new version confirms. The talk is kept on the order.
import fs from 'node:fs';
import path from 'node:path';
import { systemText } from '../media-review.mjs';
import { docsDir, readOrder } from './card-record.mjs';
import { writeOrderFile } from './hand-edit.mjs';
import { jsonOf } from './gen-loop-record.mjs';
import { composeStep } from './picture-composed.mjs';
import { doorSeats, settleSoFar, TalkWaits } from './talk-seats.mjs';
import { settle } from './talks.mjs';
import { withUsage } from './usage.mjs';

const SIGNER = 'creative-director';
const RULING = ' Begin with ACCEPT: (the picture is used) or REJECT: (the '
  + 'step is made without it).';

export const talkId = (step) => `${step}/picture`;
export const talksOf = (order, step) => (order.talks ?? [])
  .filter((t) => t.id === talkId(step));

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

const tag = (version) => `[${version.slice(0, 12)}]`;

/** After a reading of `version`: opens the talk on a refusal, and moves it
 * with the director's verdict once a new version has answered. Resolves
 * with the talk, or nothing where nothing was ever refused. */
export async function reviewTalk(ctx, { version, ok, points }) {
  const { file, step, made } = ctx;
  const store = onOrder(file);
  if (ok && !store.talks.some((t) => t.id === talkId(step))) return null;
  const said = `${tag(version)} ${ok ? 'Approved.' : points.join('; ')}`;
  return settleSoFar(store.talks, { id: talkId(step),
    channel: 'picture-judge', opener: SIGNER, answerer: made.role,
    about: said, save: store.save,
    read: async () => ({ settled: ok, words: said }),
    again: async (_, t) => {
      const last = t.turns.filter((x) => ['ask', 'again'].includes(x.kind))
        .at(-1).text;
      if (last.startsWith(tag(version))) {
        throw new TalkWaits('the new version is not made yet');
      }
      return `${tag(version)} made again.`;
    },
    ...doorSeats(door(ctx, readOrder(file)), RULING) });
}

const COMPOSED_ASK = (points) => 'You asked for changes to a picture:\n'
  + `${points}\nThe picture is not used: the step is now composed without `
  + 'it, from the brand\'s type, marks and filed screens. Answer one JSON '
  + 'object: {"settled":true|false,"words":"one line: that you accept this, '
  + 'or what is still open"}.';

/** The composition ends the step with no new reading of a picture, so the
 * director is asked once whether the open matter is settled by it. */
export async function composedTalk(ctx) {
  const { file, step, made } = ctx;
  const store = onOrder(file);
  const had = store.talks.find((t) => t.id === talkId(step));
  if (!had || had.state === 'confirmed') return had;
  const ask = door(ctx, readOrder(file));
  const say = async (agent, task) => (await ask({ agent,
    model: (await import('./concept-bench.mjs')).MODEL,
    system: systemText(agent === SIGNER ? SIGNER : made.role, []), task }))
    .text;
  const note = 'Composed without the picture.';
  return settle(store.talks, { id: had.id, channel: had.channel,
    opener: had.asker, answerer: had.to, about: had.question,
    save: store.save,
    read: async (t) => jsonOf(await say(SIGNER, COMPOSED_ASK(t.question)),
      'the director\'s word on the composition'),
    again: async (words) => (words === had.question ? note
      : say(made.role, `The creative director still holds: ${words}\nThe `
        + 'step is composed without the picture. Answer in a few lines.')),
    ...doorSeats(ask, RULING) });
}

/** The managing director's ruling ends the matter: the picture is used
 * and signed on it, or the step is made without it. */
export async function byRuling({ file, step, made, r, talk, sign, flow,
  jobNumber, deps }) {
  const ruling = talk.turns.find((x) => x.kind === 'ruling');
  if (!/^\s*ACCEPT/i.test(ruling.text)) {
    const { fileRemade } = await import('./picture-remake.mjs');
    return composeStep({ file, step, sign, fileRemade: (rec) =>
      fileRemade(file, step, rec, flow, rec.round) }, [ruling.text]);
  }
  const out = path.join(docsDir(file), `${step}-ruling.md`);
  fs.writeFileSync(out, `VERDICT: approved\nVersion: ${r.version}\nRuled by `
    + `${ruling.by} after three readings: ${ruling.text}\n`);
  const model = /^Model: (\S+)\s*$/m.exec(r.text)?.[1];
  return sign(made, { model, reviewFile: out });
}
