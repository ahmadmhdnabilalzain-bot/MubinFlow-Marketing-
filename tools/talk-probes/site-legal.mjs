// Runs the real legalChanges for the site-legal channel: the Arabic
// editor's proposed edit, read by the writer of the copy.
import { LEGAL_CUT as CUT, LEGAL_GONE as GONE }
  from '../fixtures/talk-probe-samples.mjs';
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { legalChanges } from '../lib/site-legal-offer.mjs';
import { siteTalkProblems } from '../lib/site-talk.mjs';
import { ruled } from '../lib/had-testkit.mjs';
import { makes, PASSED, step, walking }
  from './plant.mjs';
import { onDisk } from './shelf.mjs';

const facts = { legal: { terms: { ar: GONE } }, live: ['Flow - Brokers'],
  products: [], offerWords: 'Brokerage work.' };

// an edit here may only cut: the change asked for is one cut more
const MORE = CUT.replace(' و ', ' ');
const carries = (x) => walking() && String(x).includes(MORE);

const seat = (read) => async ({ step, task, system = '' }) => {
  if (step.startsWith('talk-legal-check') && carries(task)) return PASSED;
  if (step === 'talk-legal-read') return JSON.stringify(read(JSON
    .parse(task)));
  if (step.startsWith('talk-have') || step === 'talk-rule') {
    const words = 'The shorter sentence goes on.';
    return JSON.stringify(step === 'talk-rule' ? { stands: true, words }
      : { confirmed: true, words });
  }
  if (step.startsWith('legal-language')) return '{"changes":[]}';
  return JSON.stringify({ to: makes(system, task) ? MORE : CUT });
};
const verdict = (settled) => (items) => ({ verdicts: items.map(({ id }) =>
  ({ id, settled: settled || carries(JSON.stringify(items)),
    words: settled || carries(JSON.stringify(items)) ? 'It does what I asked.'
    : 'The sentence does not read well yet.' })) });

async function run(read) {
  const ctx = { order: { talks: onDisk([]) }, seat: counted(seat(read)),
    cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'talk-legal-')) };
  ctx.save = () => fs.writeFileSync(path.join(ctx.cacheDir, 'order.json'),
    JSON.stringify(ctx.order));
  return { ctx, done: legalChanges(ctx, facts) };
}

export default async function probe() {
  const lost = await run(() => { throw new Error('the writer run failed'); });
  await assert.rejects(lost.done, /run failed/);
  const block = siteTalkProblems(lost.ctx.order, 'website-copy');
  // the writer's run is back: the same command ends the talk it left open
  lost.ctx.seat = counted(seat(verdict(true)));
  await legalChanges(lost.ctx, facts);
  assert.deepEqual(siteTalkProblems(lost.ctx.order, 'website-copy'), []);
  const good = await run(verdict(true));
  assert.equal((await good.done)[0].to, CUT);
  const never = await run(verdict(false));
  await step(() => never.done, undefined,
    () => legalChanges(never.ctx, facts));
  return { block,
    confirmed: good.ctx.order.talks[0], third: never.ctx.order.talks[0] };
}
