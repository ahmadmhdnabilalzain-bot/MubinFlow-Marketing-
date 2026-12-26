// A ruled talk on a preview picture (lib/preview-talk.mjs): the ruling is
// followed by one new picture, the same judge passes it, and the talk ends.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { previewTalk } from '../lib/preview-talk.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { step } from './plant.mjs';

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
  const talk = door();
  for (let round = 1; round <= 4; round += 1) {
    const heard = (on) => async () => {
      const ruling = await on.heard({ bytes: Buffer.from(`p${round}`),
        round, passed: false, plain: ['cut off'],
        judged: 'The hand is cut off.', prompt: 'A hand holding a cup.' });
      if (ruling) {
        await on.heard({ bytes: Buffer.from('new'), round: round + 1,
          passed: true, plain: [], judged: 'The cup stands alone.',
          prompt: 'A cup alone on a table.' });
      }
      return talkProblems(talks());
    };
    // run again: a new door on the same folder
    await step(heard(talk), (left) => left?.[0] ?? '',
      round === 4 ? heard(door()) : undefined).catch((e) => e);
  }
  return { third: talks()[0] };
}
