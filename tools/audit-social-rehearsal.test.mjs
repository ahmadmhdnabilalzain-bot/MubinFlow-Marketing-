// A rehearsal on stand-ins leaves our own client's filed profile as it
// found it: what stand-ins say is learned by a copy, never by the file.
import { LIVE } from './lib/website-order.mjs';
import './lib/own-site-fixture.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { rehearse } from './lib/social-rehearsal.mjs';

const FILE = path.resolve(import.meta.dirname, '..',
  `${LIVE}/client-profile.json`);

test('a rehearsal does not write to the filed profile', async () => {
  const before = fs.readFileSync(FILE, 'utf8');
  try {
    assert.equal(await rehearse(() => {}), true);
    assert.equal(fs.readFileSync(FILE, 'utf8'), before);
  } finally {
    // written only to mend a change: other tests read this file
    if (fs.readFileSync(FILE, 'utf8') !== before) {
      fs.writeFileSync(FILE, before);
    }
  }
});
