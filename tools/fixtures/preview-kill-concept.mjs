// The concept preview's run for preview-kill-run.mjs. Stories: `pass`, the
// judge passes the first picture; `refused`, it refuses every one (as it
// does in all that follow);
// `silent-talk`, it refuses and every talk seat says nothing; `throws`,
// every talk seat fails; `empty`, it answers blanks; `odd`, words that are
// not what was asked; `no-picture`, the picture door fails after sending.
import fs from 'node:fs';
import path from 'node:path';
import { doorOf } from './preview-kill-door.mjs';
import { previewOne } from '../lib/preview-run.mjs';
import { concept, facts, seams, verdict } from '../lib/preview-testkit.mjs';

export default async function run(dir, asked, called) {
  const real = asked.startsWith('door-') && doorOf(dir);
  const story = asked.replace('door-', '');
  const m = await import(
    '../../packages/marketing/src/marketing/index.ts');
  const wordmark = path.join(dir, 'wordmark.png');
  if (!fs.existsSync(wordmark)) {
    fs.writeFileSync(wordmark, Buffer.from('iVBORw0KGgo=', 'base64'));
  }
  const i = facts({ orderId: 'o1' }, { m, docs: dir, tmp: dir, wordmark,
    jobsRoot: path.join(dir, 'jobs'), ledger: { cost: 0 } });
  const s = seams({ verdicts: [verdict(story === 'pass' ? 'pass'
    : 'back')] });
  const d = { ...s.d,
    ask: async (q) => {
      called('writer');
      return s.d.ask(q);
    },
    talkAsk: async (q) => {
      called('talk');
      if (story === 'throws') throw new Error('the seat failed');
      if (story === 'empty') return { text: '  ', costUsd: 0 };
      if (story === 'odd') return { text: 'Hmm, {not json', costUsd: 0 };
      return story === 'silent-talk' ? { text: '', costUsd: 0 }
        : s.d.ask({ channel: q.channel, task: q.task, system: q.system });
    },
    image: async (a) => {
      if (real) return real(a);
      called('image', a.work);
      await new Promise((r) => setTimeout(r,
        Number(process.env.SLOW_MS ?? 0)));
      if (story === 'no-picture') throw new Error('request timed out');
      return s.d.image(a);
    },
    floor: async (a) => {
      called('judge');
      return s.d.floor(a);
    } };
  return previewOne(concept(), i, d);
}
