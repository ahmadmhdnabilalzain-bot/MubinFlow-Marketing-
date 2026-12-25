// A scene block can give up after it has tucked the still away (a slow
// device, a lost context): the still comes back, never an empty room.
import test from 'node:test';
import assert from 'node:assert/strict';
import { settle } from './lib/web-runtime/media/util.ts';

test('a block that gives up later puts its still back', async () => {
  let told;
  globalThis.MutationObserver = class {
    constructor(cb) { told = cb; } observe() {} disconnect() {}
  };
  const still = { style: { cssText: 'color:red' } };
  still.parentElement = {};
  let form = 'full';
  const block = { ready: async () => {}, form: () => form,
    reason: () => 'slow', dispose: () => {} };
  await settle(block, [still]);
  assert.notEqual(still.style.cssText, 'color:red', 'tucked while live');
  form = 'static';
  told();
  assert.equal(still.style.cssText, 'color:red');
});
