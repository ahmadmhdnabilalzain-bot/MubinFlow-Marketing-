// The bound on an order's shared context: a long talk goes whole; past
// the model's room, or a client's text past its bound, is refused in
// words, never cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CONTEXT_MAX } from './lib/context-guard.mjs';
import { NOTE_MAX } from './lib/client-bounds.mjs';
import { contextParts } from './lib/order-context.mjs';

const orderOf = (intake) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ctx-')),
    'intake.json');
  fs.writeFileSync(file, JSON.stringify(intake));
  return { client: 'c', intake: { file } };
};

test('a long conversation goes whole', () => {
  const talk = 'We bake to order every morning. '.repeat(3000);
  assert.equal(contextParts(orderOf({ transcript: talk })).talk, talk);
});

test('a context past the model\'s room is refused, naming the part', () => {
  const talk = 'x'.repeat(CONTEXT_MAX);
  assert.throws(() => contextParts(orderOf({ transcript: talk })),
    /largest part is "talk" at \d+ characters\. Nothing was sent or cut/);
});

test('a single client text past its bound is refused', () => {
  const brief = { Business: 'x'.repeat(NOTE_MAX + 1) };
  assert.throws(() => contextParts(orderOf({ brief })),
    /brief\.Business is 20001 characters.*nothing was recorded/);
});
