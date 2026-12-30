// Our offer is read from the signed brief as it is written: no mark is
// needed (5bk), and a brief that does not name the product is refused.
import { LIVE } from './lib/website-order.mjs';
import './lib/own-site-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { OWN, openOwnOrder } from './lib/social-own-order.mjs';

const open = async (edit) => {
  const { fileRecords } = await import(
    '../packages/worker-service/src/records.ts');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'offer-'));
  fs.cpSync(`${LIVE}/order.json`, path.join(dir, 'order.json'));
  fs.cpSync(`${LIVE}/docs`, path.join(dir, 'docs'), { recursive: true,
    filter: (f) => !f.includes('preview') });
  const file = path.join(dir, 'docs/client-brief.json');
  const brief = JSON.parse(fs.readFileSync(file, 'utf8'));
  edit(brief.body);
  fs.writeFileSync(file, JSON.stringify(brief));
  process.env.MF_OWN_SITE = path.relative(process.cwd(), dir);
  const records = fileRecords(path.join(dir, 'records'));
  await openOwnOrder(records, ['en']);
  return records.get('social-facts', `${OWN.client}/${OWN.order}`);
};

test('the signed brief as it is written today says our offer', async () => {
  const held = JSON.stringify(await open(() => {}));
  assert.match(held, /Insurance Brokers: demo or inquiry through Contact/);
});

test('a signed brief without the product is refused plainly', async () => {
  await assert.rejects(open((b) => {
    b.snapshot.business = 'Software for UAE businesses.';
  }), /does not say our offer/);
});
