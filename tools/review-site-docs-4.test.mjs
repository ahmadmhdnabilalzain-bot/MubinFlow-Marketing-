// The last look at the copy guard: sections, the contact goal, Home,
// and nothing filed on a review that did not run.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { guardFaults } from './lib/site-guard.mjs';
import { makeSiteDoc } from './lib/make-site-docs.mjs';
import { byLanguage } from './lib/site-page-text.mjs';

const ORDER = `${LIVE}/order.json`;
const refused = (cut) => {
  const order = JSON.parse(fs.readFileSync(ORDER, 'utf8'));
  const doc = JSON.parse(fs.readFileSync(
    'lab/w-site-docs/samples/website-copy.json', 'utf8'));
  doc.body = byLanguage('website-copy', doc.body);
  cut(doc.body);
  return guardFaults(order, 'website-copy', doc).join('\n');
};
const page = (b, p) => b.pages.find((x) => x.path === p);
const hole = (name, cut, what) => test(name, () => {
  assert.match(refused(cut), what);
});

hole('a page cut to one section in both languages', (b) => {
  const p = page(b, '/marketing');
  const cut = (t) => t.split(/\n(?=## )/).slice(0, 2).join('\n');
  p.text.en.body = cut(p.text.en.body);
  p.text.ar.body = cut(p.text.ar.body); }, /sections/);
hole('the contact page without its form action', (b) => {
  page(b, '/contact').callsToAction[0].destination = '/about'; },
/contact form/);
hole('no Home page', (b) => {
  b.pages = b.pages.filter((p) => p.path !== '/'); }, /"Home"/);

test('a document no reviewer read is never filed', async (t) => {
  const record = { envelope: { artifact: 'website-copy', version: 2,
    status: 'signed-off', reviews: [], openItems: [] } };
  const w = { client: 'demo', store: { list: async () => ({ ok: true,
    records: [{ record, version: 1 }] }) } };
  const said = [];
  t.mock.method(console, 'log', (m) => said.push(m));
  let filed = 0;
  const loop = { makeDoc: async () => ({ doc: { record, version: 1 },
    runs: [] }), file: async () => { filed += 1; } };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-4-'));
  const order = { client: 'demo', signed: [], records: [] };
  await makeSiteDoc(w, 'order.json', order, { artifact: 'website-copy',
    needs: [] }, { job: 'INT-demo' }, { file: path.join(dir, 'order.json'),
    write: () => {}, loop: { reviewHold: { held: false, lifts: [] } } },
  loop);
  fs.rmSync(dir, { recursive: true, force: true });
  process.exitCode = 0;
  assert.equal(filed, 0, said.join('\n'));
  assert.match(said.join('\n'), /make-unreviewed/);
});
