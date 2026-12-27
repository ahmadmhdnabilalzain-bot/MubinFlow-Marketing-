// A kept verdict belongs to the model that gave it: the key it is filed
// under names the seat's model, so a changed seat is asked itself.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { askRead } from './lib/unread-ask.mjs';

const RUNTIME = new URL('../org/runtime.json', import.meta.url);

test('the kept key names the seat\'s model', async () => {
  const { models } = JSON.parse(fs.readFileSync(RUNTIME, 'utf8'));
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-model-'));
  await askRead({ root, order: 'J', matter: 'J/one', print: 'p',
    seat: 'creative-director', ask: async () => 'yes',
    read: (a) => ({ kind: 'passed', a }) });
  const all = JSON.parse(fs.readFileSync(path.join(root, 'people',
    'unread.json'), 'utf8'));
  assert.equal(all['J/one'].kept.print,
    `${models['creative-director']}:p`);
});
