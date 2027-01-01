// An order file that cannot be read is no missing order: the ruling stops
// with the failure, so nothing is ruled without the client's words.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { rulingCase } from './lib/ruling-case.mjs';

test('an order file that cannot be read is thrown, not called absent', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'unread-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, 'clients', 'C-0001', 'jobs', 'C-0001-J001-site');
  fs.mkdirSync(dir, { recursive: true });
  // a link to itself: there, and unreadable
  fs.symlinkSync('order.json', path.join(dir, 'order.json'));
  assert.throws(() => rulingCase({ job: 'C-0001-J001', root }),
    (e) => e.code === 'ELOOP');
});
