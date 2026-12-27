import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { settledSaid } from './lib/site-testkit.mjs';
import { repairFaults, repairField } from './site-field-repair.mjs';

const from = { en: '## Old\n\nThe screens show a calendar.',
  ar: '## قديم\n\nتعرض الشاشات تقويمًا.' };
const good = { en: `## Who plans\n\n${'word '.repeat(25).trim()}`,
  ar: '## من يخطط\n\nمدير تسويق واحد مع تطبيقنا.' };
const ask = { name: 'x', why: 'say what the buyer gets', from,
  never: ['screen'], by: 'owner', said: 'mend it' };

test('a repair is one heading and paragraph, without banned words', () => {
  assert.deepEqual(repairFaults(ask, good), []);
  const bad = repairFaults(ask, { en: `## A\n\n${'screens '.repeat(25)}`,
    ar: 'no heading' });
  assert.deepEqual(bad.map((b) => b.field), ['en', 'ar']);
});

test('only the passage is asked for, gated and filed', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'repair-'));
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'docs'));
  const copy = { envelope: {}, body: { pages: [{ english: from.en,
    arabic: from.ar }] } };
  fs.writeFileSync(path.join(dir, 'docs', 'website-copy.json'),
    JSON.stringify(copy));
  fs.writeFileSync(file, JSON.stringify({ records: [{
    artifact: 'website-copy',
    files: [path.join(dir, 'docs', 'website-copy.json')] }] }));
  const seen = [];
  const ctx = { cacheDir: path.join(dir, 'cache'), seat: async (s) => {
    seen.push(s.task);
    return JSON.stringify(good);
  } };
  const gate = async () => ({ approved: true, models: ['claude-x'] });
  const r = await repairField(file, ask, { ctx, gate });
  assert.equal(r.ok, true, r.faults.join('; '));
  assert.equal(seen.length, 1);
  assert.ok(seen[0].includes(from.en));
  const [filed] = JSON.parse(fs.readFileSync(file, 'utf8')).wording;
  assert.equal(filed.to.en, good.en);
});

test('an agent that asked confirms the passage before it is filed',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'repair-talk-'));
    const file = path.join(dir, 'order.json');
    fs.mkdirSync(path.join(dir, 'docs'));
    fs.writeFileSync(path.join(dir, 'docs', 'website-copy.json'),
      JSON.stringify({ envelope: {}, body: { pages: [{ english: from.en,
        arabic: from.ar }] } }));
    fs.writeFileSync(file, JSON.stringify({ records: [{
      artifact: 'website-copy',
      files: [path.join(dir, 'docs', 'website-copy.json')] }] }));
    const ctx = { order: {}, cacheDir: path.join(dir, 'cache'),
      seat: async ({ step, task }) => (step === 'talk-field'
        ? settledSaid(task)
        : JSON.stringify({ ...good, words: 'I wrote the passage.' })) };
    const gate = async () => ({ approved: true, models: ['claude-x'] });
    const r = await repairField(file, { ...ask, by: 'gulf-reader' },
      { ctx, gate });
    assert.equal(r.ok, true, r.faults.join('; '));
    const order = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(order.talks[0].state, 'confirmed');
    assert.equal(order.talks[0].asker, 'gulf-reader');
    assert.equal(order.wording[0].to.ar, good.ar);
  });

test('another passage of the same name takes up no talk of the first',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'repair-two-'));
    const file = path.join(dir, 'order.json');
    const other = { en: '## Other\n\nThe screens show a list.',
      ar: '## آخر\n\nتعرض الشاشات قائمة.' };
    fs.mkdirSync(path.join(dir, 'docs'));
    const copy = path.join(dir, 'docs', 'website-copy.json');
    fs.writeFileSync(copy, JSON.stringify({ envelope: {}, body: { pages: [
      { english: from.en, arabic: from.ar },
      { english: other.en, arabic: other.ar }] } }));
    fs.writeFileSync(file, JSON.stringify({ records: [{
      artifact: 'website-copy', files: [copy] }] }));
    let down = true;
    const seat = async ({ step, task }) => {
      if (step !== 'talk-field') {
        return JSON.stringify({ ...good, words: 'I wrote the passage.' });
      }
      if (down) throw new Error('the reader is away');
      return settledSaid(task);
    };
    const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
    const run = (passage) => repairField(file,
      { ...ask, from: passage, by: 'gulf-reader' }, {
        ctx: { order: read(), jobNumber: 'J1', seat,
          cacheDir: path.join(dir, 'cache') },
        gate: async () => ({ approved: true, models: ['claude-x'] }) });
    await assert.rejects(run(from));
    down = false;
    await run(other);
    const [a, b] = read().talks;
    assert.equal(b?.id, 'website-copy:field:x#2');
    assert.equal(b.state, 'confirmed');
    assert.notEqual(a.state, 'confirmed', 'A took B\'s yes');
  });

test('two findings of one owner on one passage: neither lost', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'repair-pair-'));
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'docs'));
  const copy = path.join(dir, 'docs', 'website-copy.json');
  fs.writeFileSync(copy, JSON.stringify({ envelope: {}, body: { pages: [
    { english: from.en, arabic: from.ar }] } }));
  fs.writeFileSync(file, JSON.stringify({ records: [{
    artifact: 'website-copy', files: [copy] }] }));
  let down = true;
  const asked = [];
  const seat = async ({ step, task }) => {
    if (step !== 'talk-field') {
      asked.push(task);
      return JSON.stringify({ ...good, words: 'I wrote the passage.' });
    }
    if (down) throw new Error('the reader is away');
    return settledSaid(task);
  };
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const run = (why) => repairField(file, { ...ask, why, by: 'gulf-reader' },
    { ctx: { order: read(), jobNumber: 'J1', seat,
      cacheDir: path.join(dir, 'cache') },
    gate: async () => ({ approved: true, models: ['claude-x'] }) });
  await assert.rejects(run('say what the buyer gets'));
  down = false;
  await run('the price shown is wrong: say AED 300');
  const [talk] = read().talks;
  assert.ok(talk.question.includes('AED 300'),
    'the second finding is on no talk');
  assert.ok(talk.question.includes('say what the buyer gets'));
  assert.ok(asked.at(-1).includes('AED 300')
    && asked.at(-1).includes('say what the buyer gets'), 'owner given both');
  assert.equal(talk.state, 'confirmed');
});
