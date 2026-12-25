// Runs the real read-back of a signed brief for the read-back channel.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readBack, readBackHolds } from '../lib/read-back.mjs';

const PAGE = { summary: { en: 'x'.repeat(60), ar: 'ملخص '.repeat(12) },
  facts: {} };

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'read-back-'));
  const file = path.join(dir, 'intake.json');
  fs.writeFileSync(file, JSON.stringify({ brief: { Scope: 'A site.' } }));
  return { client: 'c', readBackRequired: true,
    intake: { kind: 'chat', file } };
}

const run = async (opener, hold) => {
  const ask = async (a) => {
    if (a.system.includes('Confirm or not')) return { text: opener() };
    if (a.system.includes('Rule on')) return { text: 'Use the page.' };
    if (a.system.includes('Say in one line')) return { text: 'I have it.' };
    return { text: JSON.stringify(PAGE) };
  };
  return readBack(order(), { ask, hold });
};

const verdict = (settled) => () => JSON.stringify({ settled,
  words: settled ? 'I take the page.' : 'It drops the launch.' });

export default async function probe() {
  let held;
  await assert.rejects(run(() => { throw new Error('asker run failed'); },
    (s) => { held = structuredClone(s); }), /asker run failed/);
  const block = readBackHolds({ ...order(), readBack: {
    status: 'awaiting-client', talks: held.talks, diff: [], faults: [] } },
  'concept');
  const good = await run(verdict(true));
  const never = await run(verdict(false));
  return { block, confirmed: good.readBack.talks[0],
    third: never.readBack.talks[0] };
}
