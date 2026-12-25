// Every delivery of the tools road refuses while a talk is open.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { folderTalkProblems, orderTalkProblems, talksIn }
  from './lib/talk-gate.mjs';
import { makers, orderStore } from './lib/logo-run.mjs';
import { siteLaunchStep } from './lib/site-launch-step.mjs';
import { clientSeams } from './lib/social-order-client.mjs';

const talk = (state) => ({ id: 't1', asker: 'copywriter',
  to: 'web-developer', state, turns: [] });
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
const put = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
};

test('a talk is found wherever a record keeps it', () => {
  const deep = { records: [{ record: { talks: [talk('answered')] } }] };
  assert.equal(talksIn(deep).length, 1);
  const dir = temp();
  put(path.join(dir, 'pieces', 'p1.loop.json'), deep);
  assert.match(folderTalkProblems(dir)[0], /t1.*not confirmed/);
  assert.match(orderTalkProblems(deep, undefined)[0], /not confirmed/);
  put(path.join(dir, 'pieces', 'p1.loop.json'),
    { talks: [talk('confirmed')] });
  assert.deepEqual(folderTalkProblems(dir), []);
});

test('a talk file that cannot be read holds the delivery', () => {
  const dir = temp();
  fs.mkdirSync(path.join(dir, 'talks'));
  fs.writeFileSync(path.join(dir, 'talks', 'x.json'), '[{');
  assert.match(folderTalkProblems(dir)[0], /cannot be read/);
});

test('the logo delivery is refused while a talk is open', async () => {
  const st = orderStore(temp());
  st.put('events.json', [{ kind: 'picked' }, { kind: 'paid' }]);
  put(path.join(st.dir, 'job', 'talks', 's--copywriter.json'),
    [talk('open')]);
  const r = await makers({ st }).deliver();
  assert.equal(r.ok, false);
  assert.match(JSON.stringify(r), /t1.*not confirmed/);
});

test('the social delivery is refused while a talk is open', async () => {
  const root = temp();
  put(path.join(root, 'pieces', 'p.loop.json'), { talks: [talk('open')] });
  const seams = clientSeams({ jobsRoot: root, jobOf: () => 'INT-gate',
    dir: () => path.join(root, 'pieces'), langsOf: async () => ['en'],
    talksOf: () => ({ talks: [], filed: () => [] }) });
  const r = await seams.deliver('c', 'o', []);
  assert.equal(r.ok, false);
  assert.match(r.message, /t1.*not confirmed/);
});

test('our own site does not go live while a talk is open', async () => {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  put(path.join(dir, 'b', 'index.html'), '');
  put(file, { orderId: 'mubinflow-ae-site', ownSite: true, client: 'demo',
    jobNumber: 'J-1', signed: ['website-build'], talks: [talk('open')],
    approved: { at: 't' },
    records: [{ artifact: 'website-build', buildDir: 'b', finished: 't' }] });
  const r = await siteLaunchStep({ file, step: 'site-live',
    jobNumber: 'J-1', deps: { env: {}, tell: async () => {},
      matter: async () => {} } });
  assert.equal(r.ok, false);
  assert.match(JSON.stringify(r), /t1.*not confirmed/);
});
