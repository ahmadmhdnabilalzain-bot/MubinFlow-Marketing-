// What a client approves for launch: the built files and the contact
// form's server settings and inbox: what the page showed is recorded, and
// the launch accepts it only while it still stands.
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { register } from 'tsx/esm/api';
import { buildRecordOf, folderSha } from './lib/build-folder.mjs';
import { launchPrint } from './lib/launch-print.mjs';
import { takeClientActs } from './lib/pick-lock.mjs';
import { siteLaunchStep } from './lib/site-launch-step.mjs';

register();

/** An approved order; `then` is the inbox the host named when the page
 * was shown, `between` what happens before the runner's next tick. */
function approvedOrder({ then, between } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'approve-form-'));
  const build = path.join(dir, 'build');
  fs.mkdirSync(build);
  fs.writeFileSync(path.join(build, 'index.html'), '<html></html>');
  fs.writeFileSync(`${build}.server.json`, '{"form":{"id":"contact"}}');
  const file = path.join(dir, 'order.json');
  // our own site's order: the only one that goes live
  const order = { client: 'demo-bakery',
    ownSite: true, orderId: 'mubinflow-ae-site',
    signed: ['website-build'], hostAccess: { ref: 'r', accountId: 'a' },
    records: [{ artifact: 'website-build', buildDir: 'build',
      finished: '2030-01-01T09:00:00Z' }] };
  // a build that may go out has passed its page review
  order.pageReviews = [{ record: buildRecordOf(order).stamp,
    outcome: 'pass' }];
  fs.writeFileSync(file, JSON.stringify(order));
  const shown = launchPrint(read(file), file, { SITE_FORM_INBOX: then });
  between?.(build);
  takeClientActs(file, { approval: { approvedBy: { name: 'N' },
    at: '2030-01-01T10:00:00Z', version: 1, fingerprint: shown.fingerprint,
    ...(shown.inbox ? { inbox: shown.inbox } : {}) },
  hosting: { host: 'cloudflare', domain: 'demo.example' } });
  return { dir, build, file, shown };
}
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
/** The live step with a host that records whether it was reached. */
async function live(file, env = {}) {
  let calls = 0;
  const http = async () => { calls += 1; throw new Error('no host'); };
  const r = await siteLaunchStep({ file, step: 'site-live',
    jobNumber: 'J-1', deps: { env, options: { http } } });
  return { r, calls };
}

test('the record is what was shown, not what is on disk at the tick',
  async () => {
    const { dir, file, shown } = approvedOrder({ between: (build) =>
      fs.writeFileSync(`${build}.server.json`, '{"form":{"id":"late"}}') });
    assert.strictEqual(read(file).approved.fingerprint, shown.fingerprint);
    const { r, calls } = await live(file);
    assert.match(r.message, /approve it again/);
    assert.strictEqual(calls, 0);
    fs.rmSync(dir, { recursive: true, force: true });
  });

test('settings changed after approval ask for approval again', async () => {
  const { dir, build, file } = approvedOrder();
  fs.writeFileSync(`${build}.server.json`, '{"form":{"id":"other"}}');
  const { r, calls } = await live(file);
  assert.match(r.message, /approve it again/);
  assert.strictEqual(calls, 0);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('unchanged settings pass the approval check', async () => {
  const { dir, file } = approvedOrder();
  const { r } = await live(file);
  assert.match(r.message, /staging/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('an approval of the folder alone is refused plainly', async () => {
  const { dir, build, file } = approvedOrder();
  const o = read(file);
  delete o.approved.fingerprint;
  o.approved.sha256 = folderSha(build);
  fs.writeFileSync(file, JSON.stringify(o));
  const { r, calls } = await live(file);
  assert.match(r.message, /approve it again/);
  assert.strictEqual(calls, 0);
  fs.rmSync(dir, { recursive: true, force: true });
});

for (const [name, then, now, words] of [
  ['the host\'s inbox changed', 'a@demo.example', 'b@demo.example',
    /inbox changed since you approved/],
  ['an inbox set only at go-live', undefined, 'b@demo.example',
    /inbox was not known when you approved/],
]) {
  test(`${name}: the launch waits and prints no address`, async () => {
    const { dir, file } = approvedOrder({ then });
    const { r, calls } = await live(file, { SITE_FORM_INBOX: now });
    assert.match(r.message, words);
    assert.strictEqual(calls, 0);
    assert.doesNotMatch(fs.readFileSync(file, 'utf8')
      + JSON.stringify(r), /@demo/);
    fs.rmSync(dir, { recursive: true, force: true });
  });
}

test('the order\'s own inbox is covered, ahead of the host\'s', () => {
  const { dir, file } = approvedOrder();
  const order = { ...read(file), hosting: { inbox: 'own@demo.example' } };
  const at = (o, host) => launchPrint(o, file, { SITE_FORM_INBOX: host });
  assert.strictEqual(at(order, 'x@demo.example').fingerprint,
    at(order, 'y@demo.example').fingerprint);
  assert.notStrictEqual(at(order).fingerprint, at({ ...order,
    hosting: { inbox: 'other@demo.example' } }).fingerprint);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a later approval of the same version replaces the record', () => {
  const { dir, file } = approvedOrder();
  const again = { approvedBy: { name: 'N' }, version: 1,
    at: '2030-01-02T10:00:00Z', fingerprint: 'b'.repeat(64) };
  takeClientActs(file, { approval: again });
  assert.strictEqual(read(file).approved.fingerprint, 'b'.repeat(64));
  assert.strictEqual(takeClientActs(file, { approval: { ...again,
    at: '2030-01-03T10:00:00Z' } }), false);
  fs.rmSync(dir, { recursive: true, force: true });
});
