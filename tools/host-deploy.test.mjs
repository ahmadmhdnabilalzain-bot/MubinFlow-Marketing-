// Hosting, adjustments and the live deploy (LEDGER 4lo, 4lc): the
// website launch needs three job records before it closes, and the
// host answers the code knows are the same in the contract and in the
// connect paths. The gate itself is tested in packages/marketing
// (job-launch.test.ts) and packages/site-deploy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { generateLifecycle, LIFECYCLE_PATH } from './gen-policy.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => fs.readFileSync(`${root}${p}`, 'utf8');
const exec = JSON.parse(read('org/lifecycle/execution.json'));
const ARTS = { artifacts: [{ id: 'brief' }, { id: 'plan' }] };
const stages = (extra) => [{ stage: 'execution', order: ['plan'],
  artifacts: { plan: { needs: [{ artifact: 'brief', status: 'signed-off' }],
    cadence: 'once', clientApproval: 'always', release: true,
    feeds: [], ...extra } } },
{ stage: 'onboarding', order: ['brief'], artifacts: { brief: {
  needs: [], cadence: 'once', clientApproval: 'none', release: false,
  feeds: [] } } }];

test('website-launch needs the hosting record, approval, live check', () => {
  assert.deepEqual(exec.artifacts['website-launch'].needsRecords,
    ['hosting-record', 'final-approval', 'live-check']);
});

test('website-build is not touched by this unit', () => {
  assert.equal(exec.artifacts['website-build'].needsRecords, undefined);
});

test('the generated lifecycle carries the records of the launch', () => {
  const t = read(LIFECYCLE_PATH);
  const at = t.indexOf('"website-launch": {');
  assert.ok(at > 0);
  const row = t.slice(at, t.indexOf('feeds', at));
  assert.match(row, /needsRecords: \["hosting-record", "final-approval", /);
});

test('lifecycle: needsRecords is carried when the data has it', () => {
  const t = generateLifecycle(ARTS,
    stages({ needsRecords: ['live-check'] }));
  assert.match(t, /needsRecords: \["live-check"\]/);
  assert.doesNotMatch(generateLifecycle(ARTS, stages({})),
    /needsRecords/);
});

test('lifecycle refuses a record the gate has no check for', () => {
  assert.throws(() => generateLifecycle(ARTS,
    stages({ needsRecords: ['invoice'] })), /needsRecords/);
});

const list = (src, name) => {
  const m = new RegExp(`${name} = \\[([^\\]]*)\\]`).exec(src);
  assert.ok(m, `${name} not found`);
  return [...m[1].matchAll(/"([a-z-]+)"/g)].map((x) => x[1]);
};

test('the host answers are the same in the contract and in connect', () => {
  const c = read('packages/contract/src/marketing-product-hosting.ts');
  const s = read('packages/site-deploy/src/connect.ts');
  assert.deepEqual(list(c, 'MARKETING_HOST_ANSWERS'),
    list(s, 'HOST_ANSWERS'));
  assert.deepEqual(list(c, 'MARKETING_DNS_HOLDERS'),
    list(s, 'DNS_HOLDERS'));
  assert.equal(list(s, 'HOST_ANSWERS').length, 5);
});
