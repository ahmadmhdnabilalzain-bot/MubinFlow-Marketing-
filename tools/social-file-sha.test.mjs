// The films door of the social order's real seams: a file of the order is
// named by its bytes, and one that is not there has no name.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { socialSeams } from './lib/social-approved-seams.mjs';

test('a film of the order is read by its bytes', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'film-sha-'));
  const seams = socialSeams({ base, jobsRoot: path.join(base, 'jobs'),
    job: () => 'INT-social-o1', agents: {}, briefOf: async () => ({}) });
  const dir = path.join(base, 'pieces', 'c', 'o1');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'p2.mp4'), 'film');
  assert.equal(await seams.fileSha('c', 'o1', 'p2.mp4'),
    createHash('sha256').update('film').digest('hex'));
  assert.equal(await seams.fileSha('c', 'o1', 'p3.mp4'), undefined);
});
