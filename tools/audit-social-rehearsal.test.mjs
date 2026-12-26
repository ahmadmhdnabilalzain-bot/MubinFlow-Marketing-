// A rehearsal on stand-ins leaves the client's filed profile as it
// found it: what stand-ins say is learned by a copy, never by the file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { madeSocialOrder } from './lib/made-social.mjs';
import { rehearse } from './lib/social-rehearsal.mjs';

const made = madeSocialOrder();
const FILE = path.join(made.dir, 'client-profile.json');

test('a rehearsal does not write to the filed profile', async () => {
  const before = fs.readFileSync(FILE, 'utf8');
  assert.equal(await rehearse(() => {}, made.dir), true);
  assert.equal(fs.readFileSync(FILE, 'utf8'), before);
});
