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

const room = () => fs.mkdtempSync(path.join(os.tmpdir(), 'kept-model-'));
const gate = (root, asked) => askRead({ root, order: 'J', matter: 'J/one',
  print: 'p', seat: 'creative-director',
  ask: async () => { asked.push(1); return 'yes'; },
  read: (a) => ({ kind: 'passed', a }) });
const file = (root) => path.join(root, 'people', 'unread.json');
const rekey = (root, key) => {
  const all = JSON.parse(fs.readFileSync(file(root), 'utf8'));
  all['J/one'].kept.print = key;
  fs.writeFileSync(file(root), JSON.stringify(all));
};

test('the same model is not asked again; another is asked once',
  async () => {
    const root = room();
    const asked = [];
    await gate(root, asked);
    await gate(root, asked);
    assert.equal(asked.length, 1);
    rekey(root, 'claude-opus-before:p'); // the seat's model changed
    await gate(root, asked);
    await gate(root, asked);
    assert.equal(asked.length, 2);
  });

test('a verdict kept before the key named a model stays, once',
  async () => {
    const root = room();
    const asked = [];
    await gate(root, asked);
    rekey(root, 'p');
    await gate(root, asked);
    assert.equal(asked.length, 1);
    const all = JSON.parse(fs.readFileSync(file(root), 'utf8'));
    assert.match(all['J/one'].kept.print, /^claude-[a-z0-9-]+:p$/);
  });
