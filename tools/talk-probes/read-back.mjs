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
import { step, makes, seesNew, walking }
  from './plant.mjs';
import './shelf.mjs';

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'read-back-'));
  const file = path.join(dir, 'intake.json');
  fs.writeFileSync(file, JSON.stringify({ brief: { Scope: 'A site.' } }));
  return { client: 'c', jobNumber: 'J-1', readBackRequired: true,
    intake: { kind: 'chat', file } };
}

const run = async (opener, hold, signed = order(), file) => {
  const facts = factsOf(signed);
  const page = { summary: pageOf(facts), facts };
  const ask = async (a) => {
    // under the walk: only a page with the change is taken, and the page
    // carries it only where its writer was told the ruling
    if (walking() && a.system.includes('Confirm or not')) {
      // the seat still runs: one that fails fails the run
      opener();
      return { text: verdict(seesNew(a))() };
    }
    if (a.system.includes('Confirm or not')) return { text: opener() };
    if (a.system.includes('Rule on')) return { text: ruled('Use the page.') };
    if (a.system.includes('you have this ruling')) return { text:
      had('I have it.') };
    return { text: JSON.stringify(walking()
      ? { ...page, summary: `${page.summary}${makes(a)}` } : page) };
  };
  return readBack(signed, { ask: counted(ask), hold, file });
};

const verdict = (settled) => () => JSON.stringify({ settled,
  words: settled ? 'I take the page.' : 'It drops the launch.' });

/** What still holds for the talk; the client's own word is waited for on
 * every page and is no hold of it. */
const holds = (r) => (r.problems ?? readBackHolds(r.order, 'concept'))
  .filter((h) => !/client has not yet confirmed/.test(h)).join('; ');

export default async function probe() {
  let held;
  await assert.rejects(run(() => { throw new Error('asker run failed'); },
    (s) => { held = structuredClone(s); }), /asker run failed/);
  const block = readBackHolds({ ...order(), readBack: {
    status: 'awaiting-client', talks: held.talks, diff: [], faults: [] } },
  'concept');
  const good = await run(verdict(true));
  // the order on file, read anew each run as the command does
  const first = order();
  const file = path.join(path.dirname(first.intake.file), 'order.json');
  const write = (o) => fs.writeFileSync(file, JSON.stringify(o));
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  write(first);
  // what a stopped run saved on the way is on the order, as the flow has it
  const hold = (state) => write({ ...read(), readBackTalk: state });
  const once = async () => {
    const r = await run(verdict(false), hold, read(), file);
    // as the command writes it: the held rows are those on file
    if (r.order) write({ ...r.order, approvals: read().approvals });
    return r;
  };
  const never = await step(once,
    holds,
    once);
  return { block, confirmed: good.readBack.talks[0],
    third: never.readBack.talks[0] };
}
