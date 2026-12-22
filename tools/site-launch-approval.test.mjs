// What a client approves for launch: the built files and the contact
// form's server settings, recorded and checked by one fingerprint.
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { register } from 'tsx/esm/api';
import { folderSha } from './lib/build-folder.mjs';
import { takeClientActs } from './lib/pick-lock.mjs';
import { siteLaunchStep } from './lib/site-launch-step.mjs';

register();

function approvedOrder() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'approve-form-'));
  const build = path.join(dir, 'build');
  fs.mkdirSync(build);
  fs.writeFileSync(path.join(build, 'index.html'), '<html></html>');
  fs.writeFileSync(`${build}.server.json`, '{"form":{"id":"contact"}}');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ client: 'demo-bakery',
    signed: ['website-build'], hostAccess: { ref: 'r', accountId: 'a' },
    records: [{ artifact: 'website-build', buildDir: 'build',
      finished: '2030-01-01T09:00:00Z' }] }));
  takeClientActs(file, { approval: { approvedBy: { name: 'N' },
    at: '2030-01-01T10:00:00Z', version: 1 },
  hosting: { host: 'cloudflare', domain: 'demo.example' } });
  return { dir, build, file };
}
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
/** The live step with a host that records whether it was reached. */
async function live(file) {
  let calls = 0;
  const http = async () => { calls += 1; throw new Error('no host'); };
  const r = await siteLaunchStep({ file, step: 'site-live',
    jobNumber: 'J-1', deps: { env: {}, options: { http } } });
  return { r, calls };
}

test('the approval records one fingerprint of files and settings', () => {
  const { dir, file } = approvedOrder();
  assert.match(read(file).approved.fingerprint, /^[0-9a-f]{64}$/);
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
