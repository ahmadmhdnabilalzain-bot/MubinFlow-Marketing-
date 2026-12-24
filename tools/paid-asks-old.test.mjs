// A hold written in the one-file form (`asks/<key>.json`) still holds:
// it is moved to the folder form as it is first read, none is lost.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { asking } from './lib/paid-asks.mjs';

function old(sent, why) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asks-'));
  fs.mkdirSync(path.join(dir, 'asks'));
  const file = path.join(dir, 'asks', 'k.json');
  fs.writeFileSync(file, JSON.stringify({ sent, why }));
  return { dir, file };
}

test('an ask held in the old form stays held, with its reason', () => {
  const { dir, file } = old(2, 'no picture');
  assert.match(asking(dir, 'k').refused, /no picture/);
  assert.equal(fs.existsSync(file), false);
  assert.match(asking(dir, 'k').refused, /no picture/);
});

test('one send counted in the old form leaves one more', () => {
  const { dir } = old(1, 'timed out');
  assert.equal(asking(dir, 'k').refused, undefined);
  assert.match(asking(dir, 'k').refused, /held/);
});
