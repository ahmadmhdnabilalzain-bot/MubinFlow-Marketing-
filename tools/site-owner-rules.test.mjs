// The owner's words for mubinflow.ae (4xg-4xk) checked on
// the output of the real build step for the stand-in order. The build
// test runs once the site build is in the repo; the checker's own tests
// run now.
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inboxFaults, productPageFaults, socialFaults, startFaults }
  from './lib/site-owner-facts.mjs';
import { madeOrder } from './lib/made-order.mjs';
import { applyOwnerAnswers, ownerJudges } from './lib/judge-by.mjs';
import { SOURCE } from '../docs/briefs/site-v3-client/source.js';

const root = path.resolve(import.meta.dirname, '..');
const has = (f) => fs.existsSync(path.join(root, f));
const BUILD = has('tools/lib/site-build/maker.mjs')
  && has('tools/lib/site-build-standin.mjs');
const skip = BUILD ? false : 'the site build has not landed';
const APP = 'https://app.example.test';
const INBOX = 'inbox-sentinel@example.test';
// 4xi, 4yw: every account of the client material is the owner's own
const CONFIRMED = SOURCE.social.map((s) => s.url);
const page = (file, body) => ({ file, html: `<main>${body}</main>` });
const link = (h) => `<a href="${h}">x</a>`;

const STOCK = [{ name: 'Nakhla - Stock', kind: 'contact',
  label: null }];
const claims = (pages) => productPageFaults(pages, STOCK);

test('4xg 4xh 4xi 4xk: the checker refuses each planted fault', () => {
  const good = [page('stock.html', link('/en/contact?product=stock')
    + link(CONFIRMED[0])), page('index.html', link(APP)
    + link(CONFIRMED[1]))];
  assert.deepEqual([...inboxFaults(good, INBOX), ...startFaults(good, APP),
    ...socialFaults(good, CONFIRMED), ...claims(good)], []);
  const bad = [page('stock.html', 'Fully compliant '
    + `${INBOX} ${link('https://instagram.com/someone-else')}`)];
  assert.equal(inboxFaults(bad, INBOX).length, 1);
  assert.equal(startFaults(bad, APP).length, 1);
  assert.match(socialFaults(bad, CONFIRMED)[0], /not a confirmed/);
  assert.equal(claims(bad).length, 2);
});

test('4xi: a page with a footer must link them; a redirect need not', () => {
  const bare = { file: 'index.html', html: '<a href="/en/">x</a>' };
  const foot = { file: 'en/index.html', html: '<footer></footer>' };
  assert.deepEqual(socialFaults([bare], CONFIRMED), []);
  assert.match(socialFaults([foot], CONFIRMED)[0], /links no social/);
});

test('4xh: no app address is written into the site code', () => {
  const dirs = ['tools/lib/site-build', 'packages/site-deploy/src'];
  const bad = dirs.filter(has).flatMap((d) => fs.readdirSync(
    path.join(root, d), { recursive: true }).map(String)
    .filter((f) => /\.(mjs|ts)$/.test(f))
    .filter((f) => /onrender\.com/.test(fs.readFileSync(
      path.join(root, d, f), 'utf8'))).map((f) => `${d}/${f}`));
  assert.deepEqual(bad, []);
});

/** The wordmark and the screens, placed where the build reads them. */
function siteFiles(out, order, deps, screens) {
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  return [path.join(deps.brandDir, 'mubinflow-wordmark-paper.svg'),
    ...screens.map((id) => path.join(order.screensDir, `${id}.webp`))]
    .map((file) => {
      const to = `assets/${path.basename(file)}`;
      fs.copyFileSync(file, path.join(out, to));
      return { file, to };
    });
}

async function built() {
  const from = (f) => import(path.join(root, 'tools/lib', f));
  const { standInOrder } = await from('site-build-standin.mjs');
  const { SCREENS, standInAsk } = await from('site-build-fixture.mjs');
  const { buildSite } = await from('site-build/maker.mjs');
  const { workCache } = await from('site-build/work-cache.mjs');
  Object.assign(process.env, { SITE_APP_URL: APP, SITE_FORM_INBOX: INBOX });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-owner-'));
  const { order, deps } = standInOrder(dir);
  const out = path.join(dir, 'build');
  const files = siteFiles(out, order, deps, SCREENS);
  const concept = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
    'website-concept.json'), 'utf8')).body.landingConcepts[0];
  const answer = standInAsk();
  const ask = async ({ unit }) => ({ content: (await answer({ unit })).text,
    costUsd: 0 });
  const r = await buildSite({ order, concept, files, out, ask,
    brand: 'MubinFlow', hero: null, board: [], harden: false,
    cache: workCache(path.join(dir, 'site-work')), check: () => [],
    textCheck: () => [], qa: async () => [],
    layout: async () => ({ faults: new Map(), lab: new Map() }) });
  assert.equal(r.ok, true, String(r.faults));
  return fs.readdirSync(out, { recursive: true }).map(String)
    .filter((f) => f.endsWith('.html')).map((file) => ({ file,
      html: fs.readFileSync(path.join(out, file), 'utf8') }));
}

let pages;
const site = () => (pages ??= built());

test('4xg: the built site never carries the form inbox', { skip },
  async () => assert.deepEqual(inboxFaults(await site(), INBOX), []));

test('4xg: the form delivery reads SITE_FORM_INBOX by name',
  { skip: has('packages/site-deploy/src/adapters/cloudflare-site.ts')
    ? false : 'the hosted form has not landed' }, () => {
    const dir = path.join(root, 'packages/site-deploy/src');
    const reads = fs.readdirSync(dir, { recursive: true }).map(String)
      .filter((f) => f.endsWith('.ts')).some((f) => fs.readFileSync(
        path.join(dir, f), 'utf8').includes('SITE_FORM_INBOX'));
    assert.ok(reads, 'nothing in site-deploy reads SITE_FORM_INBOX');
  });

test('4xh: Start opens the app named by SITE_APP_URL', { skip },
  async () => assert.deepEqual(startFaults(await site(), APP), []));

test('4xi: the built footer links the owner\'s accounts only', { skip },
  async () => assert.deepEqual(socialFaults(await site(), CONFIRMED), []));

const COMMON = /(^|\/)(index|about|contact|404)\.html$/;

test('4xk: a built product page claims nothing and asks by the form',
  { skip }, async () => {
    const own = (await site()).filter((p) => !COMMON.test(p.file));
    assert.ok(own.length, 'the build made no product page');
    const names = own.map((p) => ({ name: path.basename(p.file, '.html') }));
    assert.deepEqual(productPageFaults(own, names), []);
    const asks = /<main[^>]*>[\s\S]*href="[^"]*contact[\s\S]*<\/main>/;
    assert.ok(own.some((p) => asks.test(p.html)),
      'no product page asks by the site form');
  });

test('4xj: the own-site order is never approved by time', () => {
  const order = { ...madeOrder().order, ownSite: true, judgeBy: 'owner' };
  assert.ok(ownerJudges(order), 'the owner no longer judges this order');
  assert.doesNotMatch(JSON.stringify(Object.keys(order)),
    /silence|reviewWindow|deadline|approveBy/i);
  const waiting = { body: { previews: [{ concept: 'c1',
    outcome: 'awaiting-owner', madeAt: '2000-01-01T00:00:00+04:00' }] } };
  const [row] = applyOwnerAnswers(waiting, []).body.previews;
  assert.equal(row.outcome, 'awaiting-owner');
});

test('4xk: the brokers overview PDF is not committed', () => {
  const found = execFileSync('git', ['ls-files', 'docs/briefs/*.pdf'],
    { cwd: root, encoding: 'utf8' });
  assert.equal(found, '');
});
