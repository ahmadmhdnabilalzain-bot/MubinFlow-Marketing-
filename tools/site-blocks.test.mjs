// The section blocks (docs/plan/block-library.md): an order reaches each
// one through the real build, in both languages; each says when it fits,
// is refused where its content is missing, and passes the UI bans.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { scanText } from './check-ui-bans.mjs';
import { BLOCKS, contentOf } from './lib/site-build/blocks/index.mjs';
import { parseCopy } from './lib/site-build/copy-parse.mjs';
import { fits, planFaults } from './lib/site-build/design.mjs';
import { PRICES, PROOF, SECTIONS }
  from './fixtures/site-blocks-copy.mjs';
import { filedOf } from './lib/site-build/blocks/filed.mjs';
import { buildBlocks } from './fixtures/site-blocks.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'blocks-'));
const IDS = Object.keys(SECTIONS);
// the designs whose content is only what the order has on file
const FILED = Object.keys(BLOCKS).filter((id) => /the order/
  .test(BLOCKS[id].copy));
const nodesOf = (md) => parseCopy(`# t\n\np\n\n${md}`).sections[0];
const given = { screen: 'dashboard',
  filed: { proof: PROOF.quotes, prices: PRICES } };

test('every block has its rules, a stand-in and reads both languages',
  () => {
    assert.deepEqual(Object.keys(BLOCKS).sort(), [...IDS].sort());
    for (const [id, b] of Object.entries(BLOCKS)) {
      assert.ok(b.when && b.not && b.copy && b.schema, id);
      for (const lang of ['en', 'ar']) {
        assert.ok(contentOf(id, nodesOf(SECTIONS[id][lang]),
          { ...given, lang }), `${id} ${lang}`);
      }
    }
  });

test('a section that cannot fill a block is not offered it', () => {
  const plain = nodesOf('## A\n\nOnly a paragraph.');
  // the object block asks only for words and a true picture
  for (const id of IDS.filter((x) => x !== 'object')) {
    assert.ok(!fits(plain, true, given.filed).includes(id)
      || FILED.includes(id), id);
  }
  assert.ok(!fits(plain, false).includes('object'));
});

test('an order reaches every block, in English and Arabic', async () => {
  const r = await buildBlocks(tmp(), { ids: IDS });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const task = r.asked.find((a) => a.unit === 'page-home').task;
  for (const id of IDS) assert.match(task, new RegExp(`- ${id}: use when`));
  for (const lang of ['en', 'ar']) {
    const file = path.join(r.out, lang, 'index.html');
    const html = fs.readFileSync(file, 'utf8');
    for (const id of IDS) {
      assert.match(html, new RegExp(`class="sec blk blk-${id} bk-c-`), id);
    }
    assert.match(html, lang === 'ar' ? /dir="rtl"/ : /dir="ltr"/);
    assert.deepEqual(scanText(`${lang}/index.html`, html)
      .map((f) => `${f.rule}: ${f.why}`), []);
  }
});

test('a page with no block carries no block stylesheet', async () => {
  const r = await buildBlocks(tmp(), { ids: ['figures'], plan: { hero: 'type',
    sections: [{ layout: 'rows' }] } });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.doesNotMatch(fs.readFileSync(path.join(r.out, 'en/index.html'),
    'utf8'), /--bk-r|\.blk-/);
});

test('a plan naming a block the words cannot fill is refused', () => {
  const page = { doc: { en: { sections: [nodesOf('## A\n\nText.')] },
    ar: { sections: [nodesOf('## أ\n\nنص.')] } } };
  const plan = { hero: 'type', sections: [{ layout: 'figures' }] };
  assert.match(planFaults(plan, page, []).join(), /cannot hold/);
});

test('proof and prices show only what the order has on file', async () => {
  const plain = nodesOf(SECTIONS.proof.en);
  assert.ok(FILED.includes('proof') && FILED.includes('pricing'));
  for (const id of FILED) {
    assert.ok(!fits(plain, true).includes(id), id);
  }
  const load = (file) => (file === 'q' ? { quotes: [{ ...PROOF.quotes[0],
    consentedOn: '' }] } : { ...PRICES, currency: 'USD' });
  assert.deepEqual(filedOf({ siteProof: { file: 'q' },
    priceList: { file: 'p' } }, load), { proof: [], prices: null });
  const r = await buildBlocks(tmp(), { ids: ['proof'], unfiled: true });
  assert.equal(r.ok, false);
  assert.match(r.faults.join(), /cannot hold its content/);
});

test('the design system picks the index footer', async () => {
  const r = await buildBlocks(tmp(), { ids: ['figures'], pages: true,
    system: { footer: 'index' } });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.match(r.asked[0].task, /"footer": "index"/);
  for (const lang of ['en', 'ar']) {
    const html = fs.readFileSync(path.join(r.out, lang, 'index.html'), 'utf8');
    assert.match(html, /class="bk-index"/);
    assert.equal(html.match(/<a href="[^"]*"[^>]*><span>/g).length, 3);
    assert.deepEqual(scanText(`${lang}/index.html`, html), []);
  }
});
