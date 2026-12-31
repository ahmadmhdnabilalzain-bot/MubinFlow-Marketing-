// 4me: the flow tools read client lines from the gated store; a group
// whose gate record has not passed shows its English in the Arabic place.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { groupShown, storeLine, storeLineBoth } from './lib/client-store.mjs';

const AR = /[\u0600-\u06FF]/;
function store(gated) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'store-'));
  fs.mkdirSync(path.join(dir, 'groups'));
  fs.writeFileSync(path.join(dir, 'groups', 'demo.json'), JSON.stringify({
    en: { hi: ['Hello ', '{name}.'] },
    ar: { hi: ['\u0645\u0631\u062d\u0628\u0627 ', '{name}.'] } }));
  fs.writeFileSync(path.join(dir, 'en.json'), '{}');
  fs.writeFileSync(path.join(dir, 'ar.json'), '{}');
  fs.writeFileSync(path.join(dir, 'gated.json'), JSON.stringify({ gated }));
  return dir;
}

test('4me: before the gate passes the Arabic place holds the English', () => {
  const dir = store([]);
  const l = storeLine('demo.hi', { name: 'Sam' }, dir);
  assert.equal(l.en, 'Hello Sam.');
  assert.equal(l.ar, 'Hello Sam.');
  assert.equal(groupShown('demo', dir), false);
  const b = storeLineBoth('demo.hi', { name: 'Sam' },
    { name: '\u0633\u0627\u0645' }, dir);
  assert.equal(b.ar, 'Hello Sam.');
  assert.ok(!AR.test(b.en + b.ar));
});

test('4me: once the group is gated the Arabic is shown', () => {
  const dir = store(['demo']);
  const b = storeLineBoth('demo.hi', { name: 'Sam' },
    { name: '\u0633\u0627\u0645' }, dir);
  assert.equal(b.en, 'Hello Sam.');
  assert.ok(AR.test(b.ar) && b.ar.endsWith('\u0633\u0627\u0645.'));
  assert.throws(() => storeLine('demo.none', {}, dir), /no client line/);
});

test('4me: the flow tools write no Arabic of their own', () => {
  for (const f of ['lib/client-flow-commands.mjs',
    'lib/watermark.mjs']) {
    const t = fs.readFileSync(new URL(`./${f}`, import.meta.url), 'utf8');
    assert.ok(!AR.test(t), `${f} holds Arabic in code`);
  }
});
