import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { settledSaid } from './lib/site-testkit.mjs';
import { repairField } from './site-field-repair.mjs';

const from = { en: '## Old\n\nThe screens show a calendar.',
  ar: '## قديم\n\nتعرض الشاشات تقويمًا.' };
const good = { en: `## Who plans\n\n${'word '.repeat(25).trim()}`,
  ar: '## من يخطط\n\nمدير تسويق واحد مع تطبيقنا.' };

test('the same passage repaired again gets a talk of its own', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-field-'));
  const file = path.join(dir, 'order.json');
  const copy = path.join(dir, 'docs', 'website-copy.json');
  fs.mkdirSync(path.dirname(copy));
  fs.writeFileSync(copy, JSON.stringify({ envelope: {}, body: { pages: [
    { english: from.en, arabic: from.ar }] } }));
  fs.writeFileSync(file, JSON.stringify({ records: [{
    artifact: 'website-copy', files: [copy] }] }));
  const ctx = { order: {}, cacheDir: path.join(dir, 'cache'),
    seat: async ({ step, task }) => (step === 'talk-field'
      ? settledSaid(task) : JSON.stringify(good)) };
  const gate = async () => ({ approved: true, models: ['claude-x'] });
  const ask = { name: 'x', why: 'say what the buyer gets', from,
    never: ['screen'], by: 'gulf-reader', said: 'mend it' };
  await repairField(file, ask, { ctx, gate });
  await repairField(file, { ...ask, why: 'now say who plans it' },
    { ctx, gate });
  assert.deepEqual(ctx.order.talks.map((t) => t.state),
    ['confirmed', 'confirmed']);
});
