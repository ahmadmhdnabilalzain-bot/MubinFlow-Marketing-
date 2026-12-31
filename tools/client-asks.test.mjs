// What the tools road puts in front of the client for a yes has a client
// approval in org/lifecycle, and what has one there is put to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MAKEABLE, READ } from './lib/make-rules.mjs';
import { PRODUCER } from './lib/site-doc-frame.mjs';
import { SITE_APPROVED } from './lib/site-approval.mjs';
import { CHANGEABLE } from './lib/site-return.mjs';

const dir = path.join(import.meta.dirname, '..', 'org', 'lifecycle');
const rows = Object.assign({}, ...fs.readdirSync(dir).map((f) =>
  JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).artifacts));
const theirs = (a) => rows[a].clientApproval !== 'none';

// where the client is asked, beside the site's own documents
const ASKED_ELSEWHERE = {
  'client-brief': 'the one yes in the chat',
  'website-concept': 'the pick of a concept',
};

test('the site documents put to the client are those they approve', () => {
  assert.deepEqual(SITE_APPROVED, Object.keys(PRODUCER).filter(theirs));
  assert.deepEqual(CHANGEABLE, SITE_APPROVED);
});

test('every paper this road makes that is theirs is put to them', () => {
  const made = MAKEABLE.filter((a) => a !== READ && rows[a] && theirs(a));
  assert.deepEqual(made.sort(),
    [...Object.keys(ASKED_ELSEWHERE), ...SITE_APPROVED].sort());
});
