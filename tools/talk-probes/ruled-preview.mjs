// A ruled talk on a preview picture (lib/preview-talk.mjs).
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { previewTalk } from '../lib/preview-talk.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { step } from './plant.mjs';

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-preview-'));
  const ask = counted(async (q) => {
    const t = `${q.system}${q.task}`;
    if (/"confirmed"/.test(t)) return { text: had('I have it.') };
    return { text: /"stands"/.test(t) ? ruled('No more pictures.')
      : 'The hand is cut off.' };
  });
  const talk = previewTalk({ dir, job: 'INT-x', concept: 'a', ask });
  for (let round = 1; round <= 4; round += 1) {
    const heard = (on) => on.heard({ bytes: Buffer.from(`p${round}`), round,
      passed: false, plain: ['cut off'],
      judged: 'The hand is cut off.', prompt: 'A hand holding a cup.' });
    // run again: a new door on the same folder
    await step(() => heard(talk), (ruling) => (ruling
      ? `a ruled concept never passes: ${ruling}` : ''), round === 4
      ? () => heard(previewTalk({ dir, job: 'INT-x', concept: 'a', ask }))
      : undefined).catch((e) => e);
  }
  const file = path.join(dir, 'talks.json');
  const got = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { third: (got.talks ?? got)[0] };
}
