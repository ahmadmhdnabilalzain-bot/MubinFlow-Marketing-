// LEDGER 5dp: the manager who rules reads the whole chat in order, each
// turn with who said it and no line swapped for a number.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { rulingCase, withOrderWords } from './lib/ruling-case.mjs';
import { asRuling } from './lib/ruling-model.mjs';

const ASKED = '**Agency**: shall the header stay dark green on every page?';
const SAID = 'no, make the header white and keep the green for buttons only';

test('the ruler on an order reads the chat as it was held', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ruler-chat-'));
  const dir = path.join(root, 'internal', 'J1');
  fs.mkdirSync(dir, { recursive: true });
  const transcript = [ASKED, `**Client**: ${SAID}`, '**Agency**: and the '
    + 'footer too?', '**Client**: yes'].join('\n');
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: {}, transcript }));
  fs.writeFileSync(path.join(dir, 'order.json'), JSON.stringify({
    jobNumber: 'J1', intake: { file: intake },
    amendments: [{ said: SAID, by: 'client', changes: [] }] }));
  const got = rulingCase({ job: 'J1', root });
  assert.ok(got.includes(transcript), got);
  fs.rmSync(root, { recursive: true, force: true });
});

test('where the host wrote every chat on the order, all are read', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ruler-chat-all-'));
  const dir = path.join(root, 'internal', 'J1');
  fs.mkdirSync(dir, { recursive: true });
  const chatSaid = ['Agency: shall the header stay dark green?',
    `Client: ${SAID}`, 'Agency: which photo opens the page?',
    'Client: the second one'];
  fs.writeFileSync(path.join(dir, 'order.json'),
    JSON.stringify({ jobNumber: 'J1', chatSaid }));
  const got = rulingCase({ job: 'J1', root });
  assert.ok(got.includes(chatSaid.join('\n')), got);
  fs.rmSync(root, { recursive: true, force: true });
});

test('each ruling reads the order in hand again, at the model door',
  async () => {
    let reads = 0;
    const read = async () => {
      reads += 1;
      throw new Error('the reader stops here');
    };
    const ask = () => asRuling(() => claudeAsk({ channel: 'click-cap',
      model: 'claude-sonnet-5-6', system: 's', task: 't' }));
    for (let i = 0; i < 2; i += 1) {
      await assert.rejects(withOrderWords({}, read, ask), /stops here/);
    }
    assert.equal(reads, 2);
  });

test('an order in hand with no words of the client is never ruled on', () =>
  assert.rejects(Promise.resolve(withOrderWords({},
    async () => ({ brief: 'b', words: [] }), () => asRuling(() => claudeAsk({
      channel: 'click-cap', model: 'claude-sonnet-5-6', system: 's',
      task: 't' })))), /no words of the client/));
