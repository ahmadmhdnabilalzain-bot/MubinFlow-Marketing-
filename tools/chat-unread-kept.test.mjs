// A reply rewritten on a ruling is read, though the run that made it
// used the last try and then stopped (chat-reply).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { replyTalk } from './lib/chat-talk.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { fileTalks } from './lib/talk-seat.mjs';
import { ruled, had, liftingText } from './lib/had-testkit.mjs';

test('chat: killed on the second ruled reply', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zc-'));
  const ctx = { dir, job: 'j', role: 'account-manager' };
  let ruledChecks = 0;
  let kill = true;
  let made = 0;
  const say = async (_who, _model, system, body) => {
    const task = `${system}\n${body}`;
    const lift = liftingText({ task });
    if (lift) return lift.text ?? lift;
    if (task.includes('"stands"')) return ruled('Say hours.', false);
    if (task.includes('"settled"')) {
      if (!/ruled [abc]/.test(body)) {
        return '{"settled":false,"words":"Still."}';
      }
      ruledChecks += 1;
      if (ruledChecks === 1) return '{"settled":false,"words":"No."}';
      if (kill) throw new Error('process killed');
      return '{"settled":true,"words":"Go."}';
    }
    return had('I have it.');
  };
  const adjust = async (what) => {
    if (!what.includes('Say hours')) return { text: 'plain', words: 'plain' };
    made += 1;
    return { text: `ruled ${'abc'[made - 1]}`, words: 'done' };
  };
  const run = () => replyTalk({ ctx, cfg: config(false),
    book: fileTalks(path.join(dir, 'talks.json')), say,
    points: [{ what: 'shorter' }], adjust, reply: 'a long reply',
    words: 'a long reply' });
  await run().catch((e) => e);
  assert.equal(made, 2);
  kill = false;
  let got;
  for (const h of [1, 7, 30]) {
    t.mock.timers.tick(h * 3600_000);
    got = await run().catch((e) => e);
    if (got.text) break;
  }
  assert.equal(made, 2);
  assert.equal(got.text, 'ruled b');
});
