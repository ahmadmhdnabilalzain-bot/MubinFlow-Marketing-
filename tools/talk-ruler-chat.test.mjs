// LEDGER 5dp: the manager who rules reads the whole chat in order, each
// turn with who said it and no line swapped for a number.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { rulingCase, withChatWriter } from './lib/ruling-case.mjs';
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
    JSON.stringify({ jobNumber: 'J1', fromApp: true, chatSaid }));
  const got = rulingCase({ job: 'J1', root });
  assert.ok(got.includes(chatSaid.join('\n')), got);
  fs.rmSync(root, { recursive: true, force: true });
});

const held = (order) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ruler-app-'));
  const dir = path.join(root, 'internal', 'J1');
  fs.mkdirSync(dir, { recursive: true });
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: {},
    transcript: `**Client**: ${SAID}` }));
  fs.writeFileSync(path.join(dir, 'order.json'),
    JSON.stringify({ jobNumber: 'J1', intake, ...order }));
  return { root, at: { job: 'J1', root } };
};

test('an app order with no chat written is never ruled on half one', () => {
  const o = held({ fromApp: true });
  assert.throws(() => rulingCase(o.at), /chat is not written/);
  fs.rmSync(o.root, { recursive: true, force: true });
});

test('an empty chat on an app order is a fault, not ruled on', () => {
  const o = held({ fromApp: true, chatSaid: [] });
  assert.throws(() => rulingCase(o.at), /chat is not written/);
  fs.rmSync(o.root, { recursive: true, force: true });
});

test('a client\'s order with no words of the client is not ruled on', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ruler-none-'));
  const dir = path.join(root, 'clients', 'C-0001', 'jobs', 'C-0001-J001-x');
  fs.mkdirSync(dir, { recursive: true });
  const at = { job: 'C-0001-J001', root };
  fs.writeFileSync(path.join(dir, 'order.json'), '{}');
  assert.throws(() => rulingCase(at), /no words of the client/);
  fs.rmSync(root, { recursive: true, force: true });
});

test('each ruling writes the chat first, at the model door too', async () => {
  const stop = async () => { throw new Error('the chat is written first'); };
  await assert.rejects(withChatWriter(stop, () => asRuling(
    () => claudeAsk({ channel: 'consult', model: 'x', task: 'rule' }),
    'the work')), /the chat is written first/);
});
