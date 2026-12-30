// A ruling on a repaired passage: the same passage again is not new work,
// so the talk holds and nothing is filed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { repairField } from './site-field-repair.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const from = { en: '## Old\n\nThe screens show a calendar.',
  ar: '## قديم\n\nتعرض الشاشات تقويمًا.' };
const good = { en: `## Who plans\n\n${'word '.repeat(25).trim()}`,
  ar: '## من يخطط\n\nمدير تسويق واحد مع تطبيقنا.' };

const notSettled = (task) => JSON.stringify({ verdicts: JSON
  .parse(task.slice(task.indexOf('['), task.lastIndexOf(']') + 1))
  .map(({ id }) => ({ id, settled: false, words: 'Nothing new.' })) });

// a ruling decides something: the question said back is refused
const RULING = 'Name the report the buyer receives in the first line.';

test('the same passage after a ruling is not filed', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-repair-'));
  const file = path.join(dir, 'order.json');
  const copy = path.join(dir, 'website-copy.json');
  fs.writeFileSync(copy, JSON.stringify({ envelope: {}, body: { pages: [
    { english: from.en, arabic: from.ar }] } }));
  fs.writeFileSync(file, JSON.stringify({ records: [{
    artifact: 'website-copy', files: [copy] }] }));
  let told = false;
  const seat = async ({ task, system = '' }) => {
    const t = `${system}${task}`;
    if (/"confirmed"/.test(t)) return had('I have it.');
    if (/"stands"/.test(t)) return ruled(RULING, false);
    told ||= task.includes(RULING);
    return /"verdicts"/.test(t) ? notSettled(task)
      : JSON.stringify({ ...good, words: 'I wrote the passage.' });
  };
  let calls = 0;
  const repair = () => repairField(file, { name: 'x',
    why: 'say what the buyer gets', from, never: ['screen'],
    by: 'gulf-reader', said: 'mend it' },
  { ctx: { order: {}, jobNumber: 'JOB-1',
    cacheDir: path.join(dir, 'cache'),
    seat: (c) => { calls += 1; return seat(c); } },
  gate: async () => ({ approved: true, models: ['claude-x'] }) });
  const held = /nothing is filed: .*ruled and not acted on/;
  await assert.rejects(repair(), held);
  const rows = () => JSON.parse(fs.readFileSync(file, 'utf8')).approvals;
  assert.deepEqual(rows().map((r) => [r.kind, r.to, r.matter]),
    [['held', 'account-manager', 'website-copy:field:x']]);
  const bought = calls;
  await assert.rejects(repair(), held);
  assert.equal(calls, bought, 'a rerun buys nothing');
  assert.equal(rows().length, 1);
  assert.equal(told, true, 'the writer is handed the ruling');
  assert.equal(JSON.parse(fs.readFileSync(copy, 'utf8')).body.pages[0]
    .english, from.en);
});

test('a silent writer on the ruling leaves a row on the order', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-silent-'));
  const file = path.join(dir, 'order.json');
  const copy = path.join(dir, 'website-copy.json');
  fs.writeFileSync(copy, JSON.stringify({ envelope: {}, body: { pages: [
    { english: from.en, arabic: from.ar }] } }));
  fs.writeFileSync(file, JSON.stringify({ records: [{
    artifact: 'website-copy', files: [copy] }] }));
  // the side asked to say it has the ruling says nothing at all
  const seat = async ({ task, system = '' }) => {
    const t = `${system}${task}`;
    if (/"confirmed"/.test(t)) return '';
    if (/"stands"/.test(t)) return ruled(RULING, false);
    return /"verdicts"/.test(t) ? notSettled(task)
      : JSON.stringify({ ...good, words: 'I wrote the passage.' });
  };
  await assert.rejects(repairField(file, { name: 'x',
    why: 'say what the buyer gets', from, never: ['screen'],
    by: 'gulf-reader', said: 'mend it' },
  { ctx: { order: {}, jobNumber: 'JOB-1',
    cacheDir: path.join(dir, 'cache'), seat },
  gate: async () => ({ approved: true, models: ['claude-x'] }) }));
  const rows = JSON.parse(fs.readFileSync(file, 'utf8')).approvals ?? [];
  assert.deepEqual(rows.map((r) => [r.kind, r.matter]),
    [['held', 'website-copy:field:x']]);
});
