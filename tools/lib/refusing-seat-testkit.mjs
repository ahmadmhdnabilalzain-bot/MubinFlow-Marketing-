// The seats of a picture's loop, where the judge finds a fault in every
// take, the maker does not agree and the manager rules it made again.
import fs from 'node:fs';
import path from 'node:path';
import { withFixed } from './gen-loop-fake.mjs';
import { emptyReview } from './gen-loop-testkit.mjs';
import { had, ruled } from './had-testkit.mjs';
import { standInReading } from './prompt-write.mjs';

const FAULT = { what: 'the loaf is cut off', where: 'the picture',
  rule: 'quality-bar' };
const followed = () => JSON.parse(standInReading({ draft: '',
  maker: 'nano_banana_3' }).text).followed;

const judged = () => ({ adjustments: [FAULT], checked: [],
  followed: followed() });

function adjusted(task, n) {
  return { outcomes: [{ index: 0, status: 'applied', reason: '' }],
    text: withFixed(task, `A whole loaf, take ${n}`), words: 'Applied.',
    followed: followed() };
}

const TALK = {
  confirm: '{"settled":false,"words":"I do not accept it."}',
  rule: ruled('Make it once more, whole.', false),
  have: had('I have the ruling.'), ack: had('I have the ruling.'),
};

/** A seat whose every call is filed under `job`, as a real one is. */
export function refusingSeat(root, job) {
  let n = 0;
  return async (c) => {
    n += 1;
    fs.appendFileSync(path.join(root, 'internal', job, 'usage.jsonl'),
      `${JSON.stringify({ outcome: 'ok', delivered: true,
        step: `social-picture-${c.step}`, callId: `seat-${n}`,
        pool: { segments: [{ id: 'x' }] } })}\n`);
    const answer = (text) => ({ text, model: c.model, callId: `seat-${n}`,
      costUsd: 0 });
    if (TALK[c.step]) return answer(TALK[c.step]);
    if (c.step === 'adjust') {
      return answer(JSON.stringify(adjusted(c.task, n)));
    }
    if (c.step === 'review' && c.task.includes('--- the made thing ---')) {
      return answer(JSON.stringify(judged()));
    }
    if (c.step !== 'review') {
      return answer(withFixed(c.task, 'A loaf on a marble counter'));
    }
    const sheet = await emptyReview(c);
    return answer(JSON.stringify({ ...JSON.parse(sheet.text),
      followed: followed() }));
  };
}
