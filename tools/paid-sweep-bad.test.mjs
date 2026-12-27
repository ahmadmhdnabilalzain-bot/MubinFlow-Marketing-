// A paid record the sweep cannot take up is one row for a person with its
// job; every record behind it is still looked at, and the row goes once it
// reads again. Nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { sweepPaid } from './lib/paid-sweep.mjs';

const http = async () => ({ status: 200, headers: {},
  body: Buffer.from(JSON.stringify({ status: 'IN_PROGRESS' })) });

test('one record of an unknown kind stops no other', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sweep-bad-'));
  const folder = path.join(root, 'jobs', 'internal', 'INT-x');
  const dir = path.join(folder, 'paid');
  fs.mkdirSync(dir, { recursive: true });
  const put = (key, by) => fs.writeFileSync(path.join(dir, `${key}.json`),
    JSON.stringify({ home: { job: 'INT-x', dir: folder }, piece: key,
      how: { by, kind: 'x' }, job: { status_url: 'u', response_url: 'u' },
      nextAt: '2020-01-01T00:00:00.000Z', looks: 0 }));
  put('aaaa', 'nobody');
  put('bbbb', 'json');
  const run = () => sweepPaid({ dir, root: path.join(root, 'jobs'), http });
  const first = await run();
  assert.deepEqual(first.map((x) => x.key), ['aaaa', 'bbbb']);
  assert.equal(first[0].state, 'unread');
  assert.notEqual(first[1].state, 'unread');
  await run();
  const rows = () => fs.readdirSync(root, { recursive: true })
    .filter((f) => /(held|order)\.json$/.test(f)).flatMap((f) => {
      const x = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
      return (Array.isArray(x) ? x : x.approvals ?? [])
        .filter((r) => r.kind === 'held' && /paid-record/.test(r.matter));
    });
  assert.equal(rows().length, 1);
  assert.match(rows()[0].why, /no look for "nobody"/);
  put('aaaa', 'json');
  await run();
  assert.equal(rows().length, 0);
});
