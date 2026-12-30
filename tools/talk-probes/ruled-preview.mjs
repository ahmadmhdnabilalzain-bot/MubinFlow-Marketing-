// A ruled talk on a preview picture (lib/preview-talk.mjs): the ruling is
// followed by one new picture, made by a writer handed the ruling; the same
// judge passes it only where it changed, and the talk then ends.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { previewTalk } from '../lib/preview-talk.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { makes, seesNew, step, walking } from './plant.mjs';
import { released } from './shelf.mjs';
import { previewOne } from '../lib/preview-run.mjs';
import { concept, facts, PNG, prompt, seams, verdict }
  from '../lib/preview-testkit.mjs';

/** The returned walk: the real run of one concept, both paid takes spent
 * and ruled, then a person's release; its writer is read at the seat. */
async function releasedTake() {
  const m = await import('../../packages/marketing/src/marketing/index.ts');
  const docs = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-take-'));
  const wordmark = path.join(docs, 'wordmark.png');
  fs.writeFileSync(wordmark, PNG);
  const s = seams({ prompts: [prompt('take one'), prompt('take two')],
    verdicts: [verdict('back')] });
  const writer = counted(s.d.ask);
  const talk = counted(async (q) => {
    const asked = `${q.system ?? ''}${q.task}`;
    const text = /"confirmed"/.test(asked) ? had('I have it.')
      : /"stands"/.test(asked) ? ruled('Lose the cut hand.')
        : 'The hand is cut off.';
    return { text, costUsd: 0 };
  });
  const run = () => previewOne(concept(), facts({ orderId: 'o1' }, { m, docs,
    wordmark, jobsRoot: path.join(docs, 'jobs') }),
  { ...s.d, ask: writer, talkAsk: talk });
  await run();
  await run();
  await released();
  await run();
}

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-preview-'));
  const ask = counted(async (q) => {
    const t = `${q.system}${q.task}`;
    if (/"confirmed"/.test(t)) return { text: had('I have it.') };
    return { text: /"stands"/.test(t) ? ruled('No more pictures.')
      : 'The hand is cut off.' };
  });
  const file = path.join(dir, 'talks.json');
  const talks = () => {
    const got = JSON.parse(fs.readFileSync(file, 'utf8'));
    return got.talks ?? got;
  };
  // a paid try is left, so the new picture is what follows the ruling
  const door = () => previewTalk({ dir, job: 'INT-x', concept: 'a', ask,
    room: () => true });
  // the writer of the pictures: its prompt before, and the one it makes to
  // a ruling, each asked once and kept, as a run keeps them
  const kept = new Map();
  const written = async (task) => {
    if (!kept.has(task)) {
      kept.set(task, (await cold({ agent: 'generation-specialist',
        system: 'You write the picture prompt.', task })).text);
    }
    return kept.get(task);
  };
  const FIRST = 'Write the prompt.';
  // walking, the writer changes it only where it was handed the ruling
  const cold = counted(async (q) => ({ text: q.task === FIRST
    || (walking() && !makes(q.task)) ? 'A hand holding a cup.'
    : `A cup alone on a table.${makes(q.task)}` }));
  const first = await written(FIRST);
  for (let round = 1; round <= 4; round += 1) {
    // each run opens the folder anew, as a run of the command does
    const heard = async () => {
      const on = door();
      const ruling = await on.heard({ bytes: Buffer.from(`p${round}`),
        round, passed: false, plain: ['cut off'],
        judged: 'The hand is cut off.', prompt: first });
      if (ruling) {
        const next = await written(`Ruling to follow: ${ruling}`);
        const passed = walking() ? seesNew(next) : next !== first;
        await on.heard({ bytes: Buffer.from(next), round: round + 1, passed,
          plain: passed ? [] : ['cut off'], prompt: next, judged: passed
            ? 'The cup stands alone.' : 'The hand is cut off.' });
      }
      // as the run does: what is still owed on the talk is asked for
      await on.unended();
      return talkProblems(talks());
    };
    await step(heard, (left) => left?.[0] ?? '',
      round === 4 ? heard : undefined).catch((e) => e);
  }
  const third = talks()[0];
  if (['whole', 'two'].includes(process.env.TALK_PLANT)) {
    await releasedTake();
  }
  return { third };
}
