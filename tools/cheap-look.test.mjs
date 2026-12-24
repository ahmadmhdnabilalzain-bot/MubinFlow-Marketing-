// The cheap-look block (clean-pool/websites/cheap-look.md, LEDGER 5co):
// every [code] line is caught on a page that breaks it and not on one
// that does not.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { FIXTURES } from './lib/cheap-look/fixtures.mjs';
import { page } from './lib/cheap-look/fixtures-page.mjs';
import { CHECKS, readList, tableFaults } from './lib/cheap-look/list.mjs';
import { launchLook, lookFaults } from './lib/cheap-look/page.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cheap-'));
let browser;
before(async () => { browser = await launchLook(); });
after(async () => {
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

const faultsOf = async (name, html, w) => {
  const file = path.join(dir, `${name}.html`);
  fs.writeFileSync(file, html);
  return lookFaults(file, { browser, widths: [w] });
};

test('the table and the list agree, line by line', () => {
  assert.deepEqual(tableFaults(), []);
});

test('a [code] line without its check fails the table', () => {
  const lines = [...readList(), { id: 'C999', tag: 'code', instead: 'x' }];
  assert.deepEqual(tableFaults(lines), ['C999 is [code] and has no check']);
  const { C10: _gone, ...less } = CHECKS;
  assert.deepEqual(tableFaults(readList(), less),
    ['C10 is [code] and has no check']);
});

test('every check has its two proof pages', () => {
  assert.deepEqual(Object.keys(CHECKS).filter((id) => !FIXTURES[id]), []);
});

for (const [id, f] of Object.entries(FIXTURES)) {
  test(`${id}: caught on the breaking page, not on the other`, async () => {
    const w = f.w ?? 1440;
    const bad = await faultsOf(`${id}-bad`, f.bad, w);
    const good = await faultsOf(`${id}-good`, f.good, w);
    const mine = (l) => l.filter((x) => x.includes(` ${id} at `));
    assert.ok(mine(bad).length > 0, `not caught; got ${bad.join('\n')}`);
    assert.deepEqual(mine(good), []);
  });
}

test('a price is no capitals run, and a white band is caught', async () => {
  const price = await faultsOf('price', page(
    '<p style="text-transform:uppercase">AED 1,300</p>'), 1440);
  assert.deepEqual(price.filter((x) => x.includes(' C25 at ')), []);
  const band = await faultsOf('band', page(
    '<div style="background:#fff;height:200px">Words</div>'), 1440);
  assert.ok(band.some((x) => x.includes(' C34 at ')), band.join('\n'));
});
