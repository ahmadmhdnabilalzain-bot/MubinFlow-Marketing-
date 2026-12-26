// Nothing of a site goes out, to staging or live, while a talk on file is
// not confirmed or cannot be read: the order file, its job folders and
// the client's own talks folder are asked.
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { siteLaunchStep } from './lib/site-launch-step.mjs';

const open = { id: 'talk-9', asker: 'copywriter', to: 'web-developer',
  state: 'open', turns: [], question: 'Which headline?' };

/** An own-site order with one built page; `write` files the talk. */
async function launch(step, write, more = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'launch-talk-'));
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'b'));
  fs.writeFileSync(path.join(dir, 'b', 'index.html'), '<html>');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'd-1', client: 'demo',
    jobNumber: 'J-1', signed: ['website-build'], ownSite: true,
    records: [{ artifact: 'website-build', buildDir: 'b',
      finished: '2026-12-23T08:00:00Z' }] }));
  const jobs = path.join(dir, 'jobs');
  put(jobs, 'clients/demo/jobs/d-1/order-file/order-id.json',
    JSON.stringify({ orderId: 'd-1' }));
  write(jobs);
  const told = [];
  const r = await siteLaunchStep({ file, step, jobNumber: 'J-1',
    deps: { env: {}, jobsRoot: jobs, tell: async (_c, _j, m) =>
      told.push(m), matter: async () => {}, ...more } });
  return { r, told, at: JSON.parse(fs.readFileSync(file, 'utf8')) };
}
const put = (jobs, rel, text) => {
  const f = path.join(jobs, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
};

const PLACES = [
  ['the client talks folder', 'clients/demo/talks/talk-9.json',
    JSON.stringify(open)],
  ['a job folder of the order', 'clients/demo/jobs/d-1/talks/a.json',
    JSON.stringify(open)],
  ['a talk file that cannot be read', 'clients/demo/talks/talk-9.json',
    '{'],
];
for (const step of ['site-staging', 'site-live']) {
  for (const [name, rel, text] of PLACES) {
    test(`${step} is held by ${name}`, async () => {
      const { r, at } = await launch(step, (j) => put(j, rel, text));
      assert.equal(r.ok, false);
      assert.match(at.siteLaunch.problem.message, /talk/);
      assert.equal(at.siteLaunch.staging, undefined);
      assert.notEqual(at.live, true);
    });
  }
}

for (const step of ['site-staging', 'site-live']) {
  test(`${step} is held by a talk the app holds, or unread`, async () => {
    for (const talkShut of [async () => 'talk app-1 is not confirmed',
      async () => { throw new Error('talk list gone'); }]) {
      const { r, at } = await launch(step, () => {}, { talkShut });
      assert.equal(r.ok, false);
      assert.match(at.siteLaunch.problem.message, /talk/);
      assert.equal(at.siteLaunch.staging, undefined);
    }
  });
}
