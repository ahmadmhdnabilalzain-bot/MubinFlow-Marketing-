// Runs the real read-back of a signed brief for the read-back channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { factsOf, readBack, readBackHolds }
  from '../lib/read-back.mjs';
import { pageOf } from '../lib/readback-testkit.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { SAME, step } from './plant.mjs';

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'read-back-'));
  const file = path.join(dir, 'intake.json');
  fs.writeFileSync(file, JSON.stringify({ brief: { Scope: 'A site.' } }));
  return { client: 'c', readBackRequired: true,
    intake: { kind: 'chat', file } };
}

const run = async (opener, hold, signed = order()) => {
  const facts = factsOf(signed);
  const page = { summary: pageOf(facts), facts };
  const ask = async (a) => {
    if (a.system.includes('Confirm or not')) return { text: opener() };
    if (a.system.includes('Rule on')) return { text: ruled('Use the page.') };
    if (a.system.includes('you have this ruling')) return { text:
      had('I have it.') };
    return { text: JSON.stringify(page) };
  };
  return readBack(signed, { ask: counted(ask), hold });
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
  const kept = order();
  const never = await step(() => run(verdict(false), undefined, kept),
    (o) => readBackHolds(o, 'concept').join('; '), SAME);
  return { block, confirmed: good.readBack.talks[0],
    third: never.readBack.talks[0] };
}
