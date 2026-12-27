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
import { had, ruled, lifting, liftingText } from './lib/had-testkit.mjs';
import { checkWithModules } from './lib/own-module-step.mjs';
import { factsOf } from './lib/read-back.mjs';
import { pageOf } from './lib/readback-testkit.mjs';
import { makeDirections } from './lib/social-directions.mjs';
import { fileTalks } from './lib/talk-seat.mjs';

/** The come-back time of a silent talk passes. */
const comeBack = (t) => {
  t.mock.timers.tick(11 * 60_000);
};
const clock = (t) => t.mock.timers.enable({ apis: ['Date'],
  now: Date.parse('2026-01-05T08:00:00Z') });

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'second-run-'));
const AGAIN = JSON.stringify({ confirmed: false, words: 'Say it again.' });
const NO = (words) => JSON.stringify({ settled: false, words });

/** The talk ids of the held rows filed in `file`. */
const rows = (file) => {
  if (!fs.existsSync(file)) return [];
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  return (doc.approvals ?? doc).filter((r) => r.kind === 'held')
    .map((r) => r.matter);
};

test('read-back run again asks for the word, not the page', async (t) => {
  clock(t);
  const dir = temp();
  const intake = path.join(dir, 'intake.json');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: { Scope: 'A site.' } }));
  fs.writeFileSync(file, JSON.stringify({ client: 'c', jobNumber: 'J-1',
    readBackRequired: true, intake: { kind: 'chat', file: intake } }));
  const facts = factsOf(JSON.parse(fs.readFileSync(file, 'utf8')));
  let pages = 0;
  let yes = false;
  const ask = async (a) => {
    // the two seats of a "stands" are asked of the ruling: no page
    const marks = liftingText(a);
    if (marks) return marks;
    if (a.system.includes('Confirm or not')) return { text: NO('Not it.') };
    if (a.system.includes('Rule on')) return { text: ruled('Use it.') };
    if (a.system.includes('you have this ruling')) {
      return { text: yes ? had('I have it.') : AGAIN };
    }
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
  // the first run files the talk's own row
  assert.match(rows(file).join(), /^read-back\/\w+$/);
  await run().catch(() => {});
  assert.equal(pages, made);
  yes = true;
  comeBack(t);
  await run();
  assert.equal(pages, made);
  assert.deepEqual(rows(file), []);
  process.exitCode = 0;
});

test('the campaign direction run again is not written again', async (t) => {
  clock(t);
  const file = path.join(temp(), 'talks.json');
  let written = 0;
  const three = JSON.stringify({ pick: 1, options: [
    { say: 'Bread arrives before the first guest sits', why: 'Mornings' },
    { say: 'One baker answers when an order must change', why: 'Trust' },
    { say: 'Every loaf shows the hour it left the oven', why: 'Fresh' }] });
  let yes = false;
  const say = async (_role, step, task) => {
    if (task && lifting(task)) return lifting(task);
    if (step === 'have') return yes ? had('I have it.') : AGAIN;
    if (step === 'rule') return ruled('Work from the first.');
    return step === 'read' ? NO('Which moment comes first?') : 'The first.';
  };
  const run = () => makeDirections({ brief: {}, say, ...fileTalks(file),
    order: 'o-1', dir: path.dirname(file),
    ask: async () => { written += 1; return { text: three }; } });
  const held = path.join(path.dirname(file), 'held.json');
  await assert.rejects(run(), { name: 'TalkHeld' });
  assert.deepEqual(rows(held), ['direction/campaign#1']);
  const made = written;
  await assert.rejects(run(), { name: 'TalkHeld' });
  assert.equal(written, made);
  yes = true;
  comeBack(t);
  assert.equal((await run()).options.length, 3);
  assert.equal(written, made);
  assert.deepEqual(rows(held), []);
});

test('a module held on its talk is not written again', async (t) => {
  clock(t);
  const dir = temp();
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, '<html><body></body></html>');
  const c = loopConfig();
  let written = 0;
  let yes = false;
  const deps = { catalogueRoot: dir, jobsRoot: dir, interact: async () => [],
    loop: { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } },
    ask: async (q) => {
      if (liftingText(q)) return liftingText(q);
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
  const held = path.join(dir, 'held.json');
  assert.ok((await run()).length);
  assert.deepEqual(rows(held), ['J-1/module/a-lamp']);
  const made = written;
  assert.match((await run()).join(), /a-lamp/);
  assert.equal(written, made);
  yes = true;
  comeBack(t);
  assert.deepEqual(await run(), []);
  assert.equal(written, made);
  assert.deepEqual(rows(held), []);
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
