// 5bi, 5bj: a site with several products holds three live products, and
// the owner's go for paid pictures covers Nano Banana 3 on this order
// only. Each refusal is shown with a planted fault. Nothing is sent.
import { withSectorBar } from './lib/sector-bar-door.mjs';
import './lib/gate-testkit.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { coverageFaults, briefItemsOf } from './lib/brief-coverage.mjs';
import { goReason } from './lib/picture-go.mjs';
import { expectedOf, guardFaults } from './lib/site-guard.mjs';
import { productFaults } from './lib/site-launch-step.mjs';
import { productPageFaults, productSetFaults }
  from './lib/site-owner-facts.mjs';
import { productBlock } from './lib/site-product-sources.mjs';
import { spendProblems } from './lib/spend-rule.mjs';
import { gatedFetch, readUsage, withUsage } from './lib/usage.mjs';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';

const LIVE = ['Nakhla - Stock', 'Nakhla - Orders', 'Nakhla - Rooms'];
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'own-'));
/** A made-up own-site order: its brief names the three live products,
 * and the owner's picture go is for this order only. */
const ID = 'made-up-own-site';
const brief = path.join(tmp(), 'client-brief.json');
fs.writeFileSync(brief, JSON.stringify({ body: {
  snapshot: { business: 'Pages: Home, Contact.' },
  offerAndSalesProcess: { heroStock: LIVE.map((product) =>
    ({ product, inStock: true })) },
  brandAndAssets: { forbiddenClaims: ['No prices anywhere'] },
  constraintsAndPermits: { claimsRestrictions: [
    'Stock: a contact request only', 'Orders: a contact request only',
    'Rooms: its button reads from the intake, a contact request'] } } }));
const intake = path.join(path.dirname(brief), 'intake.json');
fs.writeFileSync(intake, JSON.stringify({ deliverables: { list: [
  'Rooms: "Book a walkthrough"'] } }));
const ORDER = { orderId: ID, client: ID, ownSite: true, job: 'agency-only',
  sector: 'software', intake: { file: intake },
  languages: ['en', 'ar'], signed: ['website-concept'],
  records: [{ artifact: 'client-brief', files: [brief] }],
  spend: { pictures: { model: 'nano_banana_3', order: ID } } };

test('5bi: the order holds the three live products of its brief', () => {
  assert.deepEqual(suiteRecordOf(ORDER).live, LIVE);
});

test('a product file filed on an order reaches its agents', () => {
  const file = path.join(tmp(), 'stock.md');
  fs.writeFileSync(file, 'Counts every shelf.\n');
  const block = productBlock({ productSources: [{ product: 'Stock', file }] });
  assert.match(block, /product source \(Stock;[^\n]*\nCounts every shelf\./);
  // no flag adds one, and a filed file that is not there is refused
  assert.equal(productBlock({ ownSite: true }), '');
  assert.throws(() => productBlock({ productSources: [{ product: 'Stock',
    file: `${file}.gone` }] }), /ENOENT/);
});

test('5bi: a concept that leaves Rooms out is refused', () => {
  const items = briefItemsOf({}, suiteRecordOf(ORDER));
  const all = { shows: LIVE.join(', ') };
  assert.deepEqual(coverageFaults(all, items), []);
  const two = { shows: LIVE.slice(0, 2).join(', ') };
  assert.match(coverageFaults(two, items).join(), /Rooms/);
});

const page = (file, html) => ({ file, html });
const menu = (names) => `<nav id="site-menu">${names.map((n) =>
  `<a href="/${n}">x</a>`).join('')}</nav>`;
const list = (names) => `<select name="product">${names.map((n) =>
  `<option value="${n}">x</option>`).join('')}</select>`;
const SLUGS = ['stock', 'orders', 'rooms'];
const site = ({ pages = SLUGS, inMenu = SLUGS, inList = SLUGS } = {}) => [
  ...pages.map((s) => page(`en/${s}.html`, menu(inMenu))),
  page('en/contact.html', menu(inMenu) + list(inList))];

test('5bi: a page set, menu or form list missing one is refused', () => {
  assert.deepEqual(productSetFaults(site(), LIVE), []);
  const less = SLUGS.slice(0, 2);
  assert.match(productSetFaults(site({ pages: less }), LIVE).join(),
    /no page was built for Nakhla - Rooms/);
  assert.match(productSetFaults(site({ inMenu: less }), LIVE).join(),
    /the menu leaves out Nakhla - Rooms/);
  assert.match(productSetFaults(site({ inList: less }), LIVE).join(),
    /the form list leaves out Nakhla - Rooms/);
});

test('5bi: site-guard refuses a build plan without the Projects page',
  () => {
    const e = expectedOf(ORDER);
    assert.ok(e.products.includes('Nakhla - Rooms'));
    const pages = [...e.pages, ...LIVE.slice(0, 2)].map((name) => (
      { name }));
    const plan = { body: { pages } };
    assert.match(guardFaults(ORDER, 'website-brief', plan).join(),
      /no page for the product Nakhla - Rooms/);
  });

const ROOMS = [{ name: 'Nakhla - Rooms', kind: 'contact',
  label: 'Book a walkthrough' }];

test('5bi: a product page claims nothing, hides prices, picks itself', () => {
  const run = (html) => productPageFaults([page('en/rooms.html', html)],
    ROOMS, { noPrice: true }).join();
  const link = '<a href="/en/contact?product=rooms">Book a walkthrough</a>';
  assert.equal(run(`<main>${link}</main>`), '');
  assert.match(run(`<main>Certified ${link}</main>`), /claims compliance/);
  const bad = run('<main>AED 500, coming soon</main>');
  assert.match(bad, /price/);
  assert.match(bad, /coming/);
  assert.match(bad, /does not choose Nakhla - Rooms/);
  assert.match(bad, /is not "Book a walkthrough"/);
  assert.deepEqual(productPageFaults([page('en/rooms.html',
    `<main>AED 5 ${link}</main>`)], ROOMS), []);
});

const twoProductSite = (dir) => {
  const two = site({ pages: SLUGS.slice(0, 2), inMenu: SLUGS.slice(0, 2),
    inList: SLUGS.slice(0, 2) });
  for (const p of two) {
    const to = path.join(dir, 'build', p.file);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, p.html);
  }
};

test('5bi: the live step refuses a build without Projects', () => {
  const dir = tmp();
  twoProductSite(dir);
  const order = { ...ORDER, records: [...ORDER.records, {
    artifact: 'website-build', buildDir: 'build' }] };
  assert.match(productFaults(order, path.join(dir, 'o.json'))
    .join(), /no page was built for Nakhla - Rooms/);
});

const GO = ORDER.spend.pictures;
const ON = { job: 'INT-x', order: ID, provider: 'fal' };
const NANO = 'google/nano-banana-3/edit';

test('5bj: the go is Nano Banana 3 on this order, and nothing else',
  () => {
    assert.deepEqual(GO, { model: 'nano_banana_3',
      order: ID });
    assert.equal(goReason(GO, { ...ON, model: NANO }), null);
    assert.match(goReason(GO, { ...ON, model: 'fal-ai/veo3/image-to-video' }),
      /no film/);
    assert.match(goReason(GO, { ...ON, model: 'fal-ai/flux/dev' }),
      /no other model/);
    assert.match(goReason(GO, { ...ON, order: 'another', model: NANO }),
      /does not cover order another/);
    assert.match(goReason(GO, { ...ON, model: 'fal-ai/hunyuan3d/v2' }),
      /no other model/);
  });

const call = async (model, orderId) => {
  const root = tmp();
  const dir = path.join(root, 'internal', 'INT-go');
  fs.mkdirSync(dir, { recursive: true });
  const real = globalThis.fetch;
  let sent = 0;
  globalThis.fetch = async () => {
    sent++;
    return new Response('{"request_id":"q1"}',
      { headers: { 'content-type': 'application/json' } });
  };
  try {
    // our own site's order in hand, as the flow gives it to the door
    await withSectorBar(() => ORDER, () => withUsage({ job: 'INT-go',
      step: 's', role: 'r', root, order: orderId, spend: ORDER.spend },
    () => gatedFetch(`https://queue.fal.run/${model}`, { method: 'POST',
      body: '{"image_url":"https://x.test/a.png"}' })));
    return { sent, lines: readUsage(dir).length };
  } catch (e) {
    return { sent, lines: readUsage(dir).length, why: e.message };
  } finally { globalThis.fetch = real; }
};

test('5bj: the paid gateway sends Nano Banana 3 for this order', async () => {
  const c = await call(NANO, ID);
  assert.equal(c.why, undefined);
  assert.equal(c.sent, 1);
});

test('5bj: the paid gateway refuses the rest before it sends', async () => {
  for (const [model, order, why] of [
    ['fal-ai/flux/dev', ID, /no other model/],
    [NANO, 'another-order', /does not cover order another-order/],
    ['fal-ai/kling-video/v2/image-to-video', ID,
      /no film|picture go/],
  ]) {
    const c = await call(model, order);
    assert.match(c.why ?? '', why, model);
    assert.equal(c.sent, 0, model);
    assert.equal(c.lines, 0, model);
  }
});

test('5bj: spend refuses a picture model that is not on the list', () => {
  const opts = { 'no-cap': true, by: 'x', said: 'y' };
  assert.deepEqual(spendProblems({ ...opts, pictures: 'nano_banana_3' }),
    []);
  assert.match(spendProblems({ ...opts, pictures: 'made_up' }).join(),
    /--pictures must name a picture model/);
});

const flow = (...args) => spawnSync(process.execPath,
  ['tools/visual-flow.mjs', ...args], { encoding: 'utf8' });

test('5bj: a later spend rule keeps the picture go', () => {
  const file = path.join(tmp(), 'order.json');
  fs.writeFileSync(file, JSON.stringify(ORDER));
  const run = flow('spend', file, '--no-cap', '--by', 'owner',
    '--said', 'no limit');
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(fs.readFileSync(file)).spend.pictures, GO);
});

test('5bi: the build refuses a site without Projects', () => {
  const dir = tmp();
  twoProductSite(dir);
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(ORDER));
  const rec = path.join(dir, 'rec.json');
  fs.writeFileSync(rec, JSON.stringify({ kind: 'make',
    role: 'web-developer', buildDir: 'build',
    origin: 'https://made-up.example' }));
  const run = flow('build', file, rec);
  assert.match(run.stdout, /no page was built for Nakhla - Rooms/);
});
