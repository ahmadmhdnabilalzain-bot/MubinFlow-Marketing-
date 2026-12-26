// Runs the real chat ask and its reply talk for the chat-reply channel.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { counted } from './calls.mjs';
import { chatAsk } from '../lib/gen-loop-chat.mjs';
import { config } from '../lib/gen-loop-testkit.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { step } from './plant.mjs';

const points = JSON.stringify({ adjustments: [{ what: 'shorter',
  where: 'all', rule: 'account-manager/bar' }], checked: [] });

async function run(settled) {
  const rec = [];
  const ask = counted(async (a) => {
    // told the ruling, the maker comes back with a new reply: new work
    let text = JSON.stringify(a).includes('Say it shorter.')
      ? 'the short answer' : 'the answer';
    if (a.system?.startsWith('Confirm or not')) {
      // shown the ruled reply, the reviewer takes it
      const taken = String(a.task).includes('"reply":"the short answer"');
      text = JSON.stringify({ settled: settled || taken, words: 'as read' });
    } else if (a.system?.startsWith('Review this')) text = points;
    else if (a.system?.startsWith('Rule on')) {
      text = ruled('Say it shorter.', false);
    } else if (a.system?.includes('you have this ruling')) {
      text = had('I have it.');
    }
    return { text, costUsd: 0, model: a.model };
  });
  const usage = { client: 'C-0001',
    root: fs.mkdtempSync(path.join(os.tmpdir(), 'chat-probe-')) };
  await chatAsk(ask, { ask, config: config(false), usage,
    onRecord: (r) => rec.push(r) })({ task: 'a question' });
  return rec[0].talks[0];
}

export default async function probe() {
  const confirmed = await run(true);
  return { block: talkProblems([{ ...confirmed, state: 'answered' }]),
    confirmed, third: await step(() => run(false)) };
  // no `again`: a chat keeps nothing between questions
}
