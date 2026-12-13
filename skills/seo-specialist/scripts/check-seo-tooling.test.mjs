import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPlan } from './check-seo-tooling.mjs';

const sound = () => ({
  searchConsole: { propertyType: 'domain', languageFolders: true,
    api: { rowLimit: 25000, rangeMonths: 1, inspectionsPerDay: 100 } },
  indexing: { requestIndexingUrls: 3, sitemapSubmitted: true },
  crawl: { agreedWindow: true, totalLimit: 0, siteUrls: 800, threads: 5,
    jsSiteSuspected: true, renderingDecision: 'text then js sample' },
  data: { languages: ['ar', 'en'], location: 'AE' },
  speed: { templatesTested: 4, mobileRun: true },
  bing: { urlsPerDay: 50 },
});
const names = (p) => checkPlan(p).map((x) => x.setting);

test('a sound plan raises no flag', () => {
  assert.deepEqual(checkPlan(sound()), []);
});

test('crawl without a window or with robots ignored is an error', () => {
  const p = sound();
  p.crawl.agreedWindow = false;
  p.crawl.ignoreRobots = true;
  const flags = checkPlan(p);
  assert.ok(flags.some((x) => x.setting === 'crawl window'
    && x.severity === 'error'));
  assert.ok(names(p).includes('robots'));
});

test('edge: exactly 500 URL limit on a 501 URL site is flagged', () => {
  const p = sound();
  p.crawl.totalLimit = 500;
  p.crawl.siteUrls = 501;
  assert.ok(names(p).includes('crawl limit'));
  p.crawl.siteUrls = 500;
  assert.ok(!names(p).includes('crawl limit'));
});

test('api: too many rows and inspections', () => {
  const p = sound();
  p.searchConsole.api.rowLimit = 50000;
  p.searchConsole.api.inspectionsPerDay = 2001;
  assert.deepEqual(names(p).sort(), ['api rows', 'inspection']);
});

test('removal used as permanent is an error, sitemap advice is warn', () => {
  const p = sound();
  p.indexing = { removalAsPermanent: true, requestIndexingUrls: 40 };
  const flags = checkPlan(p);
  assert.equal(flags[0].setting, 'removals');
  assert.ok(flags.some((x) => x.setting === 'request indexing'
    && x.severity === 'warn'));
});

test('speed: lab score as field and no mobile', () => {
  const p = sound();
  p.speed = { reportsLabAsField: true, templatesTested: 1 };
  assert.deepEqual(names(p).sort(),
    ['field data', 'mobile', 'templates']);
});
