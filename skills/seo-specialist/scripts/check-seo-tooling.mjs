#!/usr/bin/env node
// Flags conflicting or weak settings in an SEO tooling plan (JSON).
// usage: node check-seo-tooling.mjs plan.json [--json]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const f = (severity, setting, reason, fix) =>
  ({ severity, setting, reason, fix });

function property(p) {
  const out = [];
  const s = p.searchConsole || {};
  if (!s.propertyType) return out;
  if (s.propertyType === 'url-prefix' && s.languageFolders
    && !s.domainProperty) {
    out.push(f('warn', 'property', 'url-prefix only: protocol and '
      + 'subdomain data splits', 'add a Domain property by DNS'));
  }
  if (s.crawlStatsNeeded && s.propertyType === 'url-prefix'
    && s.prefixDepth > 0) {
    out.push(f('error', 'crawl stats', 'Crawl Stats needs a root-level '
      + 'property', 'use the Domain or root prefix'));
  }
  if (s.bulkExport === false && s.monthsOfHistoryNeeded > 16) {
    out.push(f('error', 'history', 'Search Console keeps 16 months; '
      + 'bulk export has no backfill', 'start the export now'));
  }
  return out;
}

function api(p) {
  const a = (p.searchConsole || {}).api;
  if (!a) return [];
  const out = [];
  if (a.rowLimit > 25000) {
    out.push(f('error', 'api rows', 'one request returns at most '
      + '25,000 rows', 'page with startRow'));
  }
  if (a.groupByPageAndQuery && a.rangeMonths > 3 && a.dailyRepeat) {
    out.push(f('warn', 'api load', 'page and query grouping over a '
      + 'long range, repeated daily, burns load quota',
    'pull monthly and store'));
  }
  if (a.inspectionsPerDay > 2000) {
    out.push(f('error', 'inspection', 'URL inspection API allows '
      + '2,000 a day per site', 'sample or spread over days'));
  }
  return out;
}

function indexing(p) {
  const i = p.indexing || {};
  const out = [];
  if (i.requestIndexingUrls > 10 && !i.sitemapSubmitted) {
    out.push(f('warn', 'request indexing', 'many single requests',
      'submit a sitemap with lastmod'));
  }
  if (i.useIndexingApi && !['job', 'livestream'].includes(i.pageKind)) {
    out.push(f('error', 'indexing api', 'Indexing API is for job and '
      + 'livestream pages', 'use a sitemap'));
  }
  if (i.removalAsPermanent) {
    out.push(f('error', 'removals', 'removal hides a URL for about 180 '
      + 'days only', 'return 404 or 410, or add noindex'));
  }
  return out;
}

function crawl(p) {
  const c = p.crawl;
  if (!c) return [];
  const out = [];
  if (!c.agreedWindow) {
    out.push(f('error', 'crawl window', 'no agreed time and rate with '
      + 'the developer', 'agree before crawling'));
  }
  if (c.ignoreRobots && !c.ownedOrCleared) {
    out.push(f('error', 'robots', 'ignoring robots.txt on a site not '
      + 'cleared for it', 'respect robots'));
  }
  if (c.totalLimit > 0 && c.totalLimit <= 500 && c.siteUrls > 500) {
    out.push(f('error', 'crawl limit', 'free crawl limit is 500 URLs',
      'licence or sample and say so'));
  }
  if (c.threads > 5 && !c.developerApprovedThreads) {
    out.push(f('warn', 'speed', 'above the default 5 threads',
      'get the rate approved'));
  }
  if (c.jsSiteSuspected && !c.renderingDecision) {
    out.push(f('error', 'rendering', 'no rendering decision for a '
      + 'script-built site', 'crawl text only then a JS sample'));
  }
  if (c.psiUrls > 500) {
    out.push(f('warn', 'pagespeed api', 'about 36 URLs a minute at best',
      'test templates, not every URL'));
  }
  return out;
}

function data(p) {
  const d = p.data;
  if (!d) return [];
  const out = [];
  const langs = d.languages || [];
  if (!(langs.includes('ar') && langs.includes('en'))) {
    out.push(f('warn', 'languages', 'keyword plan lacks Arabic or '
      + 'English', 'research both'));
  }
  if (!d.location) {
    out.push(f('error', 'location', 'no location set', 'set UAE'));
  }
  if (d.volumesWithoutSource) {
    out.push(f('error', 'sources', 'volumes with no tool and date',
      'add the source column'));
  }
  return out;
}

function speed(p) {
  const s = p.speed;
  if (!s) return [];
  const out = [];
  if (s.reportsLabAsField) {
    out.push(f('error', 'field data', 'lab score reported as field '
      + 'result', 'report CrUX at the 75th percentile'));
  }
  if (s.templatesTested < 3) {
    out.push(f('warn', 'templates', 'fewer than three templates',
      'test home, service, article'));
  }
  if (!s.mobileRun) {
    out.push(f('error', 'mobile', 'no mobile run', 'run mobile'));
  }
  return out;
}

function bing(p) {
  const b = p.bing;
  if (!b) return [];
  const out = [];
  if (b.submitDailyAllUrls) {
    out.push(f('warn', 'bing submit', 'all URLs daily', 'IndexNow '
      + 'changes only'));
  }
  if (b.urlsPerDay > 10000) {
    out.push(f('error', 'bing quota', '10,000 URLs a day per domain',
      'spread or use IndexNow'));
  }
  return out;
}

const ORDER = { error: 0, warn: 1 };

export function checkPlan(p) {
  return [...property(p), ...api(p), ...indexing(p), ...crawl(p),
    ...data(p), ...speed(p), ...bing(p)]
    .sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: check-seo-tooling.mjs plan.json [--json]');
    process.exit(2);
  }
  const flags = checkPlan(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(flags, null, 2));
  } else if (!flags.length) console.log('PASS: no flags');
  else for (const x of flags) {
    console.log(`${x.severity.toUpperCase()} ${x.setting}: ${x.reason}`
      + ` -> ${x.fix}`);
  }
  process.exit(flags.some((x) => x.severity === 'error') ? 1 : 0);
}
