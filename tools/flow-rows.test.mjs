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

// LEDGER 4ln: the live run that each agent on the path reads its own
// pack is filed (lab/w-rules-u11/pack-reach.txt, made by pack-reach.mjs
// with the runner's own knowledge index). It must name every role of
// the chart as OK, and none missing; a new role needs a new run.
export function reachProblems(text, roles) {
  const out = [];
  for (const r of roles) {
    if (!new RegExp(`^OK  ${r} \\(`, 'm').test(text)) {
      out.push(`${r}: no OK line in the filed run`);
    }
  }
  if (/^BAD /m.test(text)) out.push('the filed run has a BAD line');
  if (!/bad: 0$/m.test(text)) out.push('the filed run does not end bad: 0');
  return out;
}

test('4ln: every role on the chart has a filed pack-reach run', async () => {
  const { buildFlowMap } = await import('./flow-map.mjs');
  const roles = Object.keys(buildFlowMap().roles);
  const text = fs.readFileSync('lab/w-rules-u11/pack-reach.txt', 'utf8');
  assert.deepEqual(reachProblems(text, roles), []);
  assert.match(reachProblems(text.replace(/^OK  copywriter.*$/m, ''),
    roles).join(), /copywriter: no OK line/);
  assert.match(reachProblems(`${text}BAD x\n`, roles).join(), /BAD line/);
  assert.match(reachProblems(text, [...roles, 'new-role']).join(),
    /new-role/);
});
