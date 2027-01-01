// W-WAVE1: what a build owes the customer when something goes wrong: the
// last good site stays, and a held review stops the spend.
import './lib/own-site-live.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildSite } from './lib/site-build/maker.mjs';
import { asideBuild } from './lib/site-build/swap.mjs';
import { siteStep } from './lib/site-build/step.mjs';
import { setup } from './lib/site-build-setup.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';
import { openGate } from './lib/pre-make.mjs';
import { paidOnce } from './lib/website-paid.mjs';
import { productIn } from './lib/site-build/compose.mjs';
import { offerSchema } from './lib/seo-geo-g-schema.mjs';
import { faqPresent } from './lib/seo-geo-g-more.mjs';
import { pageRecord } from './lib/seo-geo-site.mjs';
import { headTags } from './lib/site-layer.mjs';
import { renamed } from './lib/site-layer-apply.mjs';
import { pruneUnused } from './lib/site-build/prune.mjs';
import { prepareStories, storyFaults }
  from './lib/site-build/story/file.mjs';
import { createRequire } from 'node:module';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wave1-'));
const read = (f) => fs.readFileSync(f, 'utf8');

test('a refused rebuild leaves the last good build in place', async () => {
  const dir = tmp();
  const out = path.join(dir, 'build');
  fs.mkdirSync(out);
  fs.writeFileSync(path.join(out, 'index.html'), 'good');
  const d = setup(dir);
  const record = { artifact: 'website-build', buildDir: 'build' };
  const order = { ...d.order, records: [record] };
  // the step reads the record from the order file as it now stands
  fs.writeFileSync(path.join(dir, 'order.json'), JSON.stringify(order));
  const r = await siteStep({ file: path.join(dir, 'order.json'), order },
    d.concept,
  { name: 'MubinFlow', assets: [], harden: false }, { hero: () => null });
  assert.equal(r.ok, false);
  assert.equal(read(path.join(out, 'index.html')), 'good');
  assert.equal(fs.existsSync(`${out}-next`), false);
});

test('a kept build takes the place whole; a refused one is set aside',
  () => {
    const out = path.join(tmp(), 'build');
    fs.mkdirSync(out);
    fs.writeFileSync(path.join(out, 'old.html'), 'old');
    const no = asideBuild(out);
    fs.writeFileSync(path.join(no.dir, 'index.html'), 'bad');
    no.refuse();
    assert.equal(read(path.join(out, 'old.html')), 'old');
    assert.equal(read(path.join(`${out}-refused`, 'index.html')), 'bad');
    const yes = asideBuild(out);
    fs.writeFileSync(path.join(yes.dir, 'index.html'), 'new');
    yes.keep();
    assert.equal(read(path.join(out, 'index.html')), 'new');
    assert.equal(fs.existsSync(path.join(out, 'old.html')), false);
    for (const left of ['next', 'previous', 'refused']) {
      assert.equal(fs.existsSync(`${out}-${left}`), false, left);
    }
  });

test('a stop between the two renames never loses the good build', () => {
  const out = path.join(tmp(), 'build');
  fs.mkdirSync(`${out}-previous`);
  fs.writeFileSync(path.join(`${out}-previous`, 'index.html'), 'good');
  asideBuild(out).refuse();
  assert.equal(read(path.join(out, 'index.html')), 'good');
});

test('a held design system stops the spend: no page is drafted',
  async () => {
    const log = [];
    const r = await buildSite(setup(tmp(), { held: true, log }));
    assert.equal(r.held, true);
    assert.deepEqual(log.map((x) => x.unit), ['system']);
  });

test('a page held part way stops the pages not yet started', async () => {
  const log = [];
  const d = setup(tmp(), { log, heldUnit: (u) => u.startsWith('page-') });
  const r = await buildSite(d);
  assert.equal(r.held, true);
  const pages = log.filter((x) => x.unit.startsWith('page-'));
  // five pages are planned, four may be in flight at once
  assert.equal(pages.length, 4, pages.map((x) => x.unit).join());
});

test('a system held in a repair round stops the build there', async () => {
  const log = [];
  const d = setup(tmp(), { log, qa: () => ['a fault every page has'],
    heldUnit: (u, n) => u === 'system' && n > 1 });
  const r = await buildSite(d);
  assert.equal(r.held, true);
  assert.equal(log.at(-1).unit, 'system');
  assert.equal(log.filter((x) => x.unit === 'system').length, 2);
});

test('a refused one-page rebuild keeps the recorded page', async () => {
  const dir = tmp();
  const page = path.join(dir, 'build', 'index.html');
  fs.mkdirSync(path.dirname(page));
  fs.writeFileSync(page, 'good');
  const concept = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
  const order = { records: [{ artifact: 'website-concept',
    files: ['c.json'] }, { artifact: 'website-build', buildDir: 'build' }],
  picks: [{ concept: 'c1' }], spend: null };
  const r = await buildMaker({ live: true, premake: openGate(),
    jobsRoot: dir, loop: config(false), clip: async () => [],
    qa: async () => [], read: () => ({ body: {
      landingConcepts: [concept] } }),
    ask: stepAsk(async () => ({ text: '<html><h1>a</h1><h1>b</h1>',
      costUsd: 0 })) })({ order, jobNumber: 'J',
    file: path.join(dir, 'order.json') });
  assert.equal(r.ok, false);
  assert.equal(read(page), 'good');
});

test('paid drafts are kept until the order holds the record', async () => {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"records":[]}');
  let drafts = 0;
  const record = { artifact: 'website-visuals', started: 'a',
    finished: 'b' };
  const run = () => paidOnce(file, 'website-visuals', async ({ ask }) => {
    await ask(async () => ({ text: `d${drafts += 1}`, costUsd: 1 }))({
      step: 'draft', model: 'm', system: 's', task: 't' });
    return { records: [record], cost: 1 };
  });
  await run();
  // the runner stopped before filing: the same answer, not a new one
  await run();
  assert.equal(drafts, 1);
  fs.writeFileSync(file, JSON.stringify({ records: [record] }));
  await run();
  assert.equal(drafts, 2);
});

test('an offer is a filed price the page shows, never a sentence', () => {
  const base = { screens: {}, captures: [], first: { groups: [{
    product: { en: 'Mubin - Marketing' }, screens: [] }] } };
  const page = (t) => ({ key: 'marketing', name: 'Marketing', doc: { en: {
    lead: [{ k: 'p', t }], sections: [] } } });
  const made = (t, prices = []) => productIn(page(t), { ...base,
    onFile: { prices } }, 'en', t).service;
  const gate = (t, service) => offerSchema({ pages: [{
    url: 'https://a.example/en/', p: { text: t, ldAll: [service] } }] });
  const filed = [{ item: 'Marketing', price: 'AED 1,200 a month' }];
  const said = 'From AED 1,200 a month.';
  assert.equal(made(said, filed).offers[0].price, '1200');
  assert.deepEqual(gate(said, made(said, filed)), []);
  for (const t of ['VAT is compulsory above AED 375,000.',
    'We recovered AED 40,000.', 'A garage that bills AED 800.',
    'We recovered AED 11,200.']) {
    assert.equal(made(t, filed).offers, undefined, t);
    assert.deepEqual(gate(t, made(t, filed)), [], t);
  }
  // another product's price is not this one's
  assert.equal(made(said, [{ item: 'Brokers', price: filed[0].price }])
    .offers, undefined);
  assert.equal(gate(said, made(said)).length, 1);
});

test('a price asked on one page fails no other product page', () => {
  const app = { '@type': 'SoftwareApplication', description: 'd' };
  const pg = (p, text, ld) => ({ url: `https://a.example/${p}`,
    p: { text, ldAll: ld } });
  assert.deepEqual(offerSchema({ pages: [pg('price', 'From AED 90.', []),
    pg('app', 'Books jobs.', [app])] }), []);
});

test('a renamed picture leaves a longer path alone', () => {
  const r = { from: 'assets/a.png', to: 'assets/b-c-d.png' };
  const html = '<img src="assets/a.png" srcset="/assets/a.png 1x, '
    + './assets/a.png 2x"><meta content="https://x.ae/assets/a.png">'
    + '<img src="old-assets/a.png"><a href="assets/a.png.webp">'
    + '<img src="/media/assets/a.png">';
  assert.equal(renamed(html, r, 'https://x.ae'), html
    .replace('src="assets/a.png"', 'src="assets/b-c-d.png"')
    .replace('/assets/a.png 1x', '/assets/b-c-d.png 1x')
    .replace('./assets/a.png', './assets/b-c-d.png')
    .replace('x.ae/assets/a.png', 'x.ae/assets/b-c-d.png'));
});

test('a story whose phone twin names a screen shown nowhere else builds',
  async () => {
    const dir = tmp();
    for (const id of ['wide', 'phone']) {
      await sharp({ create: { width: 40, height: 40, channels: 3,
        background: '#246' } }).png().toFile(path.join(dir, `${id}.png`));
    }
    const s = { dir, product: 'P', small: { wide: 'phone' } };
    assert.deepEqual(storyFaults([s]), []);
    const r = await prepareStories(path.join(dir, 'out'), [s]);
    assert.ok(r.stories.P.pictures.wide.en.onPhone);
  });

test('a built product page passes the FAQ gate, not only fails it', () => {
  const url = 'https://a.example';
  const spec = { origin: url, brand: 'Mubin', org: { name: 'Mubin' },
    pages: [{ lang: 'en' }] };
  const service = { '@type': 'SoftwareApplication', name: 'Marketing' };
  const faq = '<details><summary>How?</summary><p>So.</p></details>';
  const read = (body) => ({ pages: [pageRecord(`${url}/en/marketing.html`,
    `<html><head>${headTags(spec, { path: '/en/marketing.html',
      lang: 'en', title: 't', description: 'd', service })}</head><body>`
    + `<main><h1>Marketing</h1>${body}</main></body></html>`)] });
  assert.deepEqual(faqPresent(read(faq)), []);
  assert.equal(faqPresent(read('<p>No questions.</p>')).length, 1);
});

test('a build holds only the pictures it names, and says which it left',
  () => {
    const dir = tmp();
    fs.mkdirSync(path.join(dir, 'assets'));
    const put = (f, text = 'x') => fs.writeFileSync(path.join(dir, f), text);
    put('index.html', '<img src="/assets/a%20b.png" srcset="assets/a.webp">'
      + '<link rel="stylesheet" href="assets/s.css">');
    put('assets/s.css', 'p{background:url(deep.png)}');
    for (const f of ['a b.png', 'a.webp', 'deep.png', 'data.png', 'card.png']) {
      put(`assets/${f}`);
    }
    // data.png is not named by "a.webp" or by any longer name
    put('en.html', '<img src="assets/bigcard.png">');
    assert.deepEqual(pruneUnused(dir).sort(),
      ['assets/card.png', 'assets/data.png']);
    assert.deepEqual(fs.readdirSync(path.join(dir, 'assets')).sort(),
      ['a b.png', 'a.webp', 'deep.png', 's.css']);
  });
