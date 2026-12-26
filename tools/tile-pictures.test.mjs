// The picture of a tile (LEDGER 4zb): the client's own, or one made for
// the tile's words by the order's picture step, else none. No drawn shape
// ever stands in. No model is called: every seat is a stand-in.
import './lib/gate-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildBlocks } from './fixtures/site-blocks.mjs';
import { config as loopOf, stepAsk } from './lib/gen-loop-testkit.mjs';
import { shotId, slug } from './lib/site-build/blocks/shots.mjs';
import { PER_RUN, wantedTiles } from './lib/tile-pictures.mjs';
import { makersFor } from './lib/website-makers.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'tiles-'));
const IDS = ['bento', 'switch', 'timeline', 'compare', 'figures'];
const page = (r, lang) => fs.readFileSync(path.join(r.out, lang,
  'index.html'), 'utf8');
const pictures = (html) => [...html.matchAll(
  /<span class="bk-(?:pic|shot)[^"]*"><img src="([^"]+)"/g)].map((m) => m[1]);
const photo = new URL('../packages/site-workspace/starters/'
  + 'blender-products-starter/public/posters/bottle.jpg', import.meta.url)
  .pathname;

test('with no picture filed, tiles are type and the list asks', async () => {
  const r = await buildBlocks(tmp(), { ids: IDS, direction: 'cinematic' });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  for (const lang of ['en', 'ar']) {
    // the order's own screen on the lead tile, and nothing else
    assert.equal(pictures(page(r, lang)).length, 1, lang);
    assert.doesNotMatch(page(r, lang), /assets\/form-/);
  }
  assert.ok(!fs.readdirSync(path.join(r.out, 'assets'))
    .some((f) => f.startsWith('form-')));
  assert.ok(r.shots.length > 6);
  for (const s of r.shots) {
    assert.equal(s.id, shotId(s));
    assert.ok(s.name && s.say && s.page === 'home', s.id);
  }
  assert.equal(new Set(r.shots.map((s) => s.id)).size, r.shots.length);
});

test('a filed picture goes to its own tile, in both languages', async () => {
  const first = await buildBlocks(tmp(), { ids: IDS });
  const [bento, step] = ['bento', 'timeline']
    .map((b) => first.shots.find((s) => s.block === b));
  const r = await buildBlocks(tmp(), { ids: IDS,
    tiles: { [bento.id]: photo, [slug(step.name)]: photo } });
  for (const lang of ['en', 'ar']) {
    const found = pictures(page(r, lang)).join(' ');
    assert.match(found, new RegExp(bento.id), lang);
    assert.match(found, new RegExp(slug(step.name)), lang);
    assert.equal(pictures(page(r, lang)).length, 3, lang);
  }
  const left = r.shots.map((s) => s.id);
  assert.ok(!left.includes(bento.id) && !left.includes(step.id));
});

test('the paid picture step makes one picture a tile, a few a run',
  async () => {
    const dir = tmp();
    const list = Array.from({ length: PER_RUN + 2 }, (_, i) => {
      const s = { name: `Step ${i}`, say: 'We ring you at nine.' };
      return { ...s, id: shotId(s), audience: ['Clinic managers'] };
    });
    fs.writeFileSync(path.join(dir, 'shot-list.json'), JSON.stringify(list));
    const concept = { id: 'c1', centralIdea: 'one idea',
      palette: ['112233'], layout: ['hero'], lookAndFeel: 'calm' };
    const doc = path.join(dir, 'concept.json');
    fs.writeFileSync(doc, JSON.stringify({ body: {
      landingConcepts: [concept] } }));
    const wm = path.join(dir, 'wm.png');
    fs.writeFileSync(wm, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]));
    const asked = [];
    const maker = makersFor({ live: true, wordmark: wm, loop: loopOf(false),
      ask: stepAsk(async (q) => { asked.push(q.task ?? q.prompt ?? '');
        return { text: 'a scene', costUsd: 0.1, model: 'claude-sonnet-5-6' };
      }),
      image: async () => ({ png: Buffer.from([0x89, 0x50]), costUsd: 0.2 }),
    })['website-visuals'];
    const order = { client: 'c', orderVersion: 1, spend: { cap: 30 },
      orderId: 'o1', payments: [{ order: 'o1', paid: true }],
      records: [{ artifact: 'website-concept', files: [doc] }] };
    const r = await maker({ order, file: path.join(dir, 'order.json'),
      jobNumber: 'j' });
    const names = r.records[0].files.map((f) => path.basename(f));
    assert.equal(names.length, 1 + PER_RUN);
    assert.deepEqual(names.slice(1),
      list.slice(0, PER_RUN).map((s) => `${s.id}.png`));
    // the writer is given the tile's words and asked who, when, what, why
    const brief = asked.find((t) => t.includes('Step 0'));
    assert.match(brief, /We ring you at nine\./);
    assert.match(brief, /Clinic managers/);
    assert.match(brief, /who .*moment .*why each is there/s);
    // a picture already made is not asked for again
    assert.deepEqual(wantedTiles(order, dir, { have: names }).map((s) => s.id),
      list.slice(PER_RUN).map((s) => s.id));
  });
