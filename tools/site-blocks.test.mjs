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
import { SECTIONS } from './fixtures/site-blocks-copy.mjs';
import { buildBlocks } from './fixtures/site-blocks.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'blocks-'));
const IDS = Object.keys(SECTIONS);
const nodesOf = (md) => parseCopy(`# t\n\np\n\n${md}`).sections[0];
const given = { screen: 'dashboard' };

test('every block has its rules, a stand-in and reads both languages',
  () => {
    assert.deepEqual(Object.keys(BLOCKS).sort(), [...IDS].sort());
    for (const [id, b] of Object.entries(BLOCKS)) {
      assert.ok(b.when && b.not && b.copy && b.schema, id);
      for (const lang of ['en', 'ar']) {
        const filed = undefined;
        assert.ok(contentOf(id, nodesOf(SECTIONS[id][lang]),
          { ...given, filed }), `${id} ${lang}`);
      }
    }
  });

test('a section that cannot fill a block is not offered it', () => {
  const plain = nodesOf('## A\n\nOnly a paragraph.');
  for (const id of IDS) assert.ok(!fits(plain, true).includes(id), id);
});

test('an order reaches every block, in English and Arabic', async () => {
  const r = await buildBlocks(tmp(), { ids: IDS });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const task = r.asked.find((a) => a.unit === 'page-home').task;
  for (const id of IDS) assert.match(task, new RegExp(`- ${id}: use when`));
  for (const lang of ['en', 'ar']) {
    const file = path.join(r.out, lang, 'index.html');
    const html = fs.readFileSync(file, 'utf8');
    for (const id of IDS) assert.match(html, new RegExp(`blk-${id}\\b`));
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
