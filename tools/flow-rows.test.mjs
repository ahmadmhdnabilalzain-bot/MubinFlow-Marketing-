// The lifecycle rows and catalogue entries the flow chart cites as
// proof of an approval or a hand-off (LEDGER 4ln, 4lx): each is
// asserted here, so a probe that names a row has a test that fails
// when the row changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadLifecycle } from './lib/split.mjs';

const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const org = json('org/org.json');
const life = loadLifecycle('.', org).data.artifacts;
const cat = new Map(json('org/artifacts.json').artifacts
  .map((a) => [a.id, a]));

test('the client approves the copy and the logo routes', () => {
  assert.equal(life['website-copy'].clientApproval, 'always');
  assert.equal(life['logo-routes'].clientApproval, 'always');
});

test('the agency leads the design: the client has no approval', () => {
  assert.equal(life['website-design'].clientApproval, 'none');
});

test('the launch needs the client\'s final approval record', () => {
  assert.ok(life['website-launch'].needsRecords.includes('final-approval'));
  assert.ok(life['website-launch'].needsRecords.includes('hosting-record'));
  assert.ok(life['website-launch'].needsRecords.includes('live-check'));
});

test('the operations manager signs off the launch', () => {
  assert.equal(cat.get('website-launch').signOff, 'operations-manager');
});
