// Runs the real chat ask and its reply talk for the chat-reply channel.
import 'tsx';
import { counted } from './calls.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chatAsk } from '../lib/gen-loop-chat.mjs';
import { config } from '../lib/gen-loop-testkit.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { makes, PASSED, SAME, seesNew, step, walking }
  from './plant.mjs';

const points = JSON.stringify({ adjustments: [{ what: 'shorter',
  where: 'all', rule: 'account-manager/bar' }], checked: [] });

const talksIn = (dir) => {
  const at = path.join(dir, 'talks');
  return fs.readdirSync(at).flatMap((f) => JSON.parse(
    fs.readFileSync(path.join(at, f), 'utf8')));
};

// the folder keeps the reply's talk, so the question asked again takes
// it up, as the job's folder does in a real chat
async function run(settled,
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-chat-'))) {
  const ask = counted(async (a) => {
    // told the ruling, the maker comes back with a new reply: new work
    let text = JSON.stringify(a).includes('Say it shorter.')
      ? 'the short answer' : 'the answer';
    if (walking() && !/^(Confirm or not|Review this|Rule on)/.test(a.system
      ?? '') && !a.system?.includes('you have this ruling')) {
      // the maker's reply carries the change only where told the ruling
      text = `the answer${makes(a)}`;
    }
    if (walking() && a.system?.startsWith('Confirm or not')) {
      text = seesNew(a.task) ? PASSED
        : '{"settled":false,"words":"Not in the reply."}';
    } else if (a.system?.startsWith('Confirm or not')) {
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
  await chatAsk(ask, { ask, config: config(false), usage: { dir } })(
    { task: 'a question' });
  return talksIn(dir)[0];
}

export default async function probe() {
  const confirmed = await run(true);
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-chat-'));
  return { block: talkProblems([{ ...confirmed, state: 'answered' }]),
    confirmed,
    third: await step(() => run(false, kept), undefined, SAME) };
}
