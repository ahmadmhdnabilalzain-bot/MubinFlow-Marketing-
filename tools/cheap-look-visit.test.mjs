// The final list's B lines that are measured, and the loosened or widened
// wording of C4, C84, C85, C95 and C102: a page that breaks, one that is fine.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { page } from './lib/cheap-look/fixtures-page.mjs';
import { readList } from './lib/cheap-look/list.mjs';
import { launchLook, lookFaults } from './lib/cheap-look/page.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'visit-'));
let browser;
before(async () => { browser = await launchLook(); });
after(async () => {
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

const next = '<p><a href="tel:+971501234567">Call +971 50 123 4567</a></p>';
const AR = 'lang="ar" dir="rtl"';
const word = [...'حديقة'].map((c) => `<span>${c}</span>`).join('');

test('C102: Arabic split by letter stops; a whole word passes', async () => {
  for (const [html, stops] of [[word, true], ['حديقة', false]]) {
    const file = path.join(dir, `split-${stops}.html`);
    fs.writeFileSync(file, page(`<h1>${html}</h1>${next}`, '', AR));
    const found = await lookFaults(file, { browser, widths: [1440] });
    assert.equal(found.some((x) => x.includes(' C102 at ')), stops);
  }
});

const FREE = {
  C4: page(`<a href="/offer" style="border:1px solid #333;border-radius:99px;`
    + `padding:4px 12px">Free visit this week</a><h1>Stone</h1>${next}`),
  C95: page(`<h1>Stone courtyards</h1><p style="font-size:11px">Sharjah</p>`
    + next),
};
for (const [id, html] of Object.entries(FREE)) {
  test(`${id}: what the line calls free passes`, async () => {
    const file = path.join(dir, `${id}-free.html`);
    fs.writeFileSync(file, html);
    const found = await lookFaults(file, { browser });
    assert.deepEqual(found.filter((x) => x.includes(` ${id} at `)), []);
  });
}

test('every measured line of the 204 is in the list', () => {
  const lines = readList();
  assert.equal(lines.filter((l) => l.id.startsWith('B')).length, 7);
  assert.equal(lines.filter((l) => l.id.startsWith('C')).length, 137);
});
