// A document whose new version waits still hands the client the version
// they approved.
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { siteDocsView } from './lib/site-client.mjs';
import { waitFile } from './lib/wait-file.mjs';

test('the approved version is kept beside the waiting one', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'approved-'));
  const file = path.join(dir, 'order.json');
  const order = { orderId: 'd-1', client: 'demo',
    awaiting: [{ artifact: 'website-brief', version: 2,
      doc: path.join(dir, 'two.json'),
      since: '2026-12-02T08:00:00Z' }],
    records: [{ artifact: 'website-brief', kind: 'sign-off',
      verdict: 'approved', version: 1, typed: 'approve',
      files: [path.join(dir, 'one.json')] }] };
  fs.writeFileSync(file, JSON.stringify(order));
  for (const [doc, words] of [[path.join(dir, 'one.json'),
    'The first words'], [path.join(dir, 'two.json'),
    'The second words']]) {
    const at = waitFile(file, order, doc);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, JSON.stringify({ body: { summary: words } }));
  }
  const d = siteDocsView(file).docs.find((x) =>
    x.artifact === 'website-brief');
  assert.equal(d.state, 'waiting');
  assert.equal(d.approved.version, 1);
  assert.match(d.approved.text, /The first words/);
});
