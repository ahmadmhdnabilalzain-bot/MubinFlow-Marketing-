// A run again with a ruled talk left unconfirmed: the talk on file is
// looked at first. Nothing is made again; only the confirmation is asked.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { clientCommand } from './lib/client-flow-commands.mjs';
import { handedOver } from './lib/gap-handover.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { checkWithModules } from './lib/own-module-step.mjs';
import { factsOf } from './lib/read-back.mjs';
import { pageOf } from './lib/readback-testkit.mjs';
import { makeDirections } from './lib/social-directions.mjs';
import { fileTalks } from './lib/talk-seat.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'second-run-'));
const AGAIN = JSON.stringify({ confirmed: false, words: 'Say it again.' });
const NO = (words) => JSON.stringify({ settled: false, words });

test('read-back run again asks for the word, not the page', async () => {
  const dir = temp();
  const intake = path.join(dir, 'intake.json');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: { Scope: 'A site.' } }));
  fs.writeFileSync(file, JSON.stringify({ client: 'c', jobNumber: 'J-1',
    readBackRequired: true, intake: { kind: 'chat', file: intake } }));
  const facts = factsOf(JSON.parse(fs.readFileSync(file, 'utf8')));
  let pages = 0;
  const ask = async (a) => {
    if (a.system.includes('Confirm or not')) return { text: NO('Not it.') };
    if (a.system.includes('Rule on')) return { text: ruled('Use it.') };
    if (a.system.includes('you have this ruling')) return { text: AGAIN };
    pages += 1;
    return { text: JSON.stringify({ summary: pageOf(facts), facts }) };
  };
  const run = () => clientCommand('readback', file, { 'job-number': 'J-1' },
    { read: (f) => JSON.parse(fs.readFileSync(f, 'utf8')), ask,
      write: (f, o) => fs.writeFileSync(f, JSON.stringify(o)),
      log: async () => {} });
  await run().catch(() => {});
  const made = pages;
  assert.ok(made > 0);
  await run().catch(() => {});
  assert.equal(pages, made);
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.ok(order.approvals?.some((r) => r.kind === 'held'));
  process.exitCode = 0;
});

test('the campaign direction run again is not written again', async () => {
  const file = path.join(temp(), 'talks.json');
  let written = 0;
  const three = JSON.stringify({ pick: 1, options: [
    { say: 'Bread arrives before the first guest sits', why: 'Mornings' },
    { say: 'One baker answers when an order must change', why: 'Trust' },
    { say: 'Every loaf shows the hour it left the oven', why: 'Fresh' }] });
  let yes = false;
  const say = async (_role, step) => {
    if (step === 'have') return yes ? had('I have it.') : AGAIN;
    if (step === 'rule') return ruled('Work from the first.');
    return step === 'read' ? NO('Which moment comes first?') : 'The first.';
  };
  const run = () => makeDirections({ brief: {}, say, ...fileTalks(file),
    order: 'o-1', ask: async () => { written += 1; return { text: three }; } });
  await assert.rejects(run());
  const made = written;
  await assert.rejects(run(), { name: 'TalkHeld' });
  assert.equal(written, made);
  yes = true;
  assert.equal((await run()).options.length, 3);
  assert.equal(written, made);
});

test('a module held on its talk is not written again', async () => {
  const dir = temp();
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, '<html><body></body></html>');
  const c = loopConfig();
  let written = 0;
  let yes = false;
  const deps = { catalogueRoot: dir, jobsRoot: dir, interact: async () => [],
    loop: { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } },
    ask: async (q) => {
      if (q.task.includes('this ruling')) {
        return { costUsd: 0, text: yes ? had('I have it.') : AGAIN };
      }
      if (q.task.includes('"stands"')) {
        return { costUsd: 0, text: ruled('Use the module.') };
      }
      if (q.step !== 'review') written += 1;
      return { costUsd: 0, text: q.step !== 'review'
        ? JSON.stringify({ words: 'Changed.',
          code: 'export default function mount() {}' })
        : JSON.stringify({ score: 60, adjustments: [{ what: 'sharper',
          where: 'lamp', rule: 'contrast' }] }) };
    } };
  const run = () => checkWithModules({ jobNumber: 'J-1', order: {} }, deps,
    { plan: {}, needsModule: [{ what: 'a lamp' }], behaviours: [] },
    file, dir).catch((e) => [e.message]);
  assert.ok((await run()).length);
  const made = written;
  assert.match((await run()).join(), /a-lamp/);
  assert.equal(written, made);
  yes = true;
  assert.deepEqual(await run(), []);
  assert.equal(written, made);
});

test('a confirmed research talk is taken up, not opened again', async () => {
  const gap = { action: 'voice-over', is: 'a voice over', why: 'none' };
  const talks = [];
  let reads = 0;
  const run = (note) => handedOver([{ gap, near: [], note }], { talks,
    maker: 'film-editor', say: async (_r, step) => {
      if (step === 'read') reads += 1;
      return '{"settled":true,"words":"Yes."}';
    } });
  const first = await run(null);
  assert.equal(await run('research failed lately'), first);
  assert.equal(await run('research failed lately'), first);
  assert.equal(talks.length, 1);
  assert.equal(reads, 1);
});
