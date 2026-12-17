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
    ['hosting-record', 'final-approval', 'live-check', 'site-bar']);
});

test('website-build is not touched by this unit', () => {
  assert.equal(exec.artifacts['website-build'].needsRecords, undefined);
});

test('the generated lifecycle carries the records of the launch', () => {
  const t = read(LIFECYCLE_PATH);
  const at = t.indexOf('"website-launch": {');
  assert.ok(at > 0);
  const row = t.slice(at, t.indexOf('feeds', at));
  assert.match(row, /needsRecords: \[\s*"hosting-record",\s*"final-approval",/);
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
  assert.equal(list(s, "HOST_ANSWERS").length, 6);
});

// LEDGER 4lo: after the pick the client chooses the motion, pays, and
// only then is the site built; hosting is asked during the build, the
// adjustments are made in the chat, and the site goes live (a live
// check), not only handed over as files.
const rowsOf = (ex) => ex.artifacts;
const names = (row) => (row.needs ?? []).map((n) => n.artifact);

/** The problems of the order from the pick to the live site. */
export function liveOrderProblems(ex) {
  const rows = rowsOf(ex);
  const out = [];
  const build = rows['website-build'];
  const launch = rows['website-launch'];
  if (!names(build).includes('website-motion-choice')) {
    out.push('the build does not wait for the motion choice');
  }
  if (build.needsPaid !== true) out.push('the build does not wait for pay');
  if (!names(launch).includes('website-build')) {
    out.push('the launch does not need the build');
  }
  for (const r of ['hosting-record', 'final-approval', 'live-check']) {
    if (!(launch.needsRecords ?? []).includes(r)) {
      out.push(`the launch does not need ${r}`);
    }
  }
  if (launch.clientApproval !== 'always') {
    out.push('the client does not approve the final version');
  }
  return out;
}

test('4lo: pick, motion, pay, build, host, adjust, deploy live', () => {
  assert.deepEqual(liveOrderProblems(exec), []);
  const bad = structuredClone(exec);
  bad.artifacts['website-build'].needsPaid = false;
  assert.deepEqual(liveOrderProblems(bad),
    ['the build does not wait for pay']);
  const bare = structuredClone(exec);
  bare.artifacts['website-launch'].needsRecords = ['hosting-record'];
  assert.match(liveOrderProblems(bare).join(), /live-check/);
  // the adjustments are made in the chat, by an agent, in code
  assert.match(read('packages/marketing/src/marketing/services/'
    + 'adjust-chat.ts'), /export (async )?function/);
  // the live check is a gate of the site package, not a file hand-over
  assert.match(read('packages/site-deploy/src/live-check.ts'),
    /export (async )?function/);
});
