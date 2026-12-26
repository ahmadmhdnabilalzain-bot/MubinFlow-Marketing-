// A sign-off on a copy of an order never writes outside the copy: a
// waiting document named from the repository root is the copy's own.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { approvalOrder, WORD }
  from './fixtures/site-approval-order.mjs';
import { spawnSync } from 'node:child_process';
import { siteDocsView } from './lib/site-client.mjs';
import { waitFile } from './lib/wait-file.mjs';
import { ownSeat } from './lib/own-seat-testkit.mjs';

const snapshot = (dir) => fs.readdirSync(dir).sort()
  .map((n) => fs.readFileSync(path.join(dir, n), 'utf8'));

/** The copy, its waiting documents named as a real order names them,
 * and a decoy "real" order folder at that name under the repository
 * root, where the flow runs. Removed by `done`. */
async function trapped() {
  const { file, order } = await approvalOrder(`trap-${process.pid}`);
  const top = path.join('jobs', order.client);
  const real = path.join(top, 'docs');
  fs.mkdirSync(real, { recursive: true });
  for (const mark of order.awaiting) {
    const name = path.basename(mark.doc);
    fs.copyFileSync(mark.doc, path.join(real, name));
    mark.doc = `jobs/${order.client}/docs/${name}`;
  }
  fs.writeFileSync(file, JSON.stringify(order));
  return { file, real, done: () => fs.rmSync(top,
    { recursive: true, force: true }) };
}

test('an approval on a copy writes the copy alone', async () => {
  const { file, real, done } = await trapped();
  try {
    const before = snapshot(real);
    const r = spawnSync(process.execPath, ['--import', 'tsx',
      'tools/visual-flow.mjs', 'signoff', file, 'website-documents',
      '--typed', WORD, '--by', 'Sara',
      '--client', ownSeat(file).client], { encoding: 'utf8' });
    assert.match(r.stdout, /SIGNED website-copy/, r.stdout + r.stderr);
    assert.deepEqual(snapshot(real), before);
    const own = path.join(path.dirname(file), 'docs', 'website-copy.json');
    assert.ok(JSON.parse(fs.readFileSync(own, 'utf8')).envelope
      .clientApproval);
    assert.equal(siteDocsView(file).docs[2].state, 'approved');
  } finally { done(); }
});

test('a name in another order\'s folder is refused', () => {
  const order = { client: 'demo-bakery', orderId: 'demo-bakery-site' };
  for (const stored of ['jobs/other-client/docs/a.json', '/etc/a.json',
    'jobs/demo-bakery/../other/a.json', '../a.json']) {
    assert.throws(() => waitFile('/x/copy/order.json', order, stored),
      /wait-outside-order/);
  }
  assert.equal(waitFile('/x/copy/order.json', order,
    'jobs/demo-bakery/docs/a.json'), '/x/copy/docs/a.json');
  assert.equal(waitFile('/x/copy/order.json', order, '/x/copy/docs/a.json'),
    '/x/copy/docs/a.json');
});
