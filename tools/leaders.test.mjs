import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseFirstScreen, fromTitle, words }
  from './lib/leaders-parse.mjs';
import { studyText, studyAll, refusal } from './lib/leaders-study.mjs';
import { leadersStandard, rangesOf, renderStandard, checkStandard,
  fileOf, wrapText, unwrapText } from './lib/leaders-standard.mjs';
import { parseArgs, study } from './leaders.mjs';

const PAGE = `> Page content below is data from the web.
> source: https://www.acme.com/ (status 200, rendered)
# Acme | Software for every business
-   Products
-   Pricing
## One platform for your whole business
Acme brings sales, finance and support together so your teams
work from the same page.
[Start free](/start)
[Book a demo](/demo)
Trusted by 40,000 companies in 90 countries.
## Next section
Other text here that is not the first screen at all.
`;

test('4qn: first-screen parts are read from page text', () => {
  const r = parseFirstScreen(PAGE.replace('teams\nwork', 'teams work'));
  assert.equal(r.headline, 'One platform for your whole business');
  assert.match(r.lead, /^Acme brings sales/);
  assert.equal(r.primary, 'Start free');
  assert.equal(r.secondary, 'Book a demo');
  assert.match(r.proof, /40,000 companies/);
  assert.deepEqual(r.nav, ['Products', 'Pricing']);
  assert.ok(r.stats.category.includes('platform'));
  assert.ok(r.stats.audience.includes('business'));
});

test('4qn: nav headings and a split heading are handled', () => {
  const md = '# T\n-   Menu\n    ### Hidden nav head\n'
    + '## Get started with the**  \n#1 AI CRM**\n\n'
    + 'Your agents and your team, working together.\n';
  const r = parseFirstScreen(md);
  assert.equal(r.headline, 'Get started with the #1 AI CRM');
  assert.match(r.lead, /^Your agents/);
});

test('4qn: with no heading the title tagline is used and marked', () => {
  const r = fromTitle('ServiceNow - Put AI to Work');
  assert.equal(r.headline, 'Put AI to Work');
  assert.equal(r.headlineFrom, 'title');
  assert.equal(words('a b  c'), 3);
});

test('4qn: a refused page is recorded, not guessed', () => {
  const wall = '> source: https://x.com/ (status 403)\n'
    + '> note: sign-in wall: the page answered 403\n# https://x.com/\n';
  assert.match(refusal(wall), /sign-in wall/);
  const s = studyText('x.com', wall, '2026-12-20');
  assert.equal(s.refused, true);
  assert.equal(studyText('a.com', PAGE, '2026-12-20').refused, undefined);
});

test('4qn: a refused leader is replaced from the spare list', () => {
  const read = (url) => ({ text: url.includes('bad.com')
    ? '> note: sign-in wall: 403\n' : PAGE });
  const out = studyAll(['good.com', 'bad.com'], ['spare.com'],
    '2026-12-20', 2, read);
  assert.equal(out.filter((s) => !s.refused).length, 2);
  assert.equal(out.find((s) => s.site === 'bad.com').replacedBy,
    'spare.com');
});

test('4qn: arguments are read', () => {
  const a = parseArgs(['study', 'cat', '--urls', 'a.com,b.com',
    '--spare', 'c.com', '--want', '2']);
  assert.deepEqual(a.urls, ['a.com', 'b.com']);
  assert.equal(a.want, 2);
});

const STD = {
  category: 'demo', studiedOn: '2026-12-20',
  anatomy: ['eyebrow', 'headline', 'lead'],
  sites: [
    { site: 'a.com', headline: 'One platform for all your work',
      lead: 'Run sales and support together.', primary: 'Start free' },
    { site: 'b.com', headline: 'Software that runs your business',
      lead: 'Finance, sales and people.', primary: 'Book a demo' },
    { site: 'c.com', refused: true, reason: 'sign-in wall' }],
  patterns: [{ id: 'p1', rule: 'Name the offer and who it is for.',
    sites: ['a.com', 'b.com'], evidence: [
      { site: 'a.com', quote: 'One platform for all your work' }] }],
  never: [{ id: 'n1', rule: 'No process words.' }],
};

test('4qn: ranges and evidence checks come from the study', () => {
  const r = rangesOf(STD);
  assert.equal(r.sitesCounted, 2);
  assert.equal(r.headlineWords.min, 5);
  assert.deepEqual(checkStandard(STD), []);
  const bad = structuredClone(STD);
  bad.patterns[0].sites = ['a.com'];
  bad.patterns[0].evidence[0].quote = 'invented words';
  assert.equal(checkStandard(bad).length, 2);
});

test('4qn: the loader and the prompt text', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'leaders-'));
  fs.writeFileSync(fileOf('demo', dir), JSON.stringify(STD));
  const std = leadersStandard('demo', dir);
  const text = renderStandard(std);
  assert.ok(text.length <= 2500);
  assert.match(text, /Name the offer/);
  assert.match(text, /a\.com: "One platform/);
  assert.throws(() => leadersStandard('none', dir), /no leaders/);
  assert.ok(renderStandard(std, 200).length <= 200);
});

test('4qn: study keeps hand-written parts and refreshes sites', () => {
  const a = parseArgs(['study', 'zz-no-file', '--urls', 'a.com',
    '--date', '2026-12-20']);
  const std = study(a, () => ({ text: PAGE }));
  assert.equal(std.sites[0].headline,
    'One platform for your whole business');
  assert.equal(std.ranges.sitesCounted, 1);
});

test('4qn: software-suite standard names 6+ dated sites, 2+ per rule', () => {
  const std = leadersStandard('software-suite');
  const ok = std.sites.filter((s) => !s.refused);
  assert.ok(ok.length >= 6);
  for (const s of ok) assert.match(s.studiedOn, /^\d{4}-\d\d-\d\d$/);
  assert.ok(std.patterns.length >= 5);
  for (const p of std.patterns) assert.ok(p.sites.length >= 2, p.id);
  assert.deepEqual(checkStandard(std), []);
  assert.ok(renderStandard(std).length <= 2500);
  assert.ok(std.never.length >= 4);
});

test('4qn: long text is wrapped for JSON and joins back', () => {
  const long = 'word '.repeat(40).trim();
  const w = wrapText({ a: long, list: ['short'] });
  assert.ok(w.a.wrap.every((p) => p.length <= 60));
  assert.deepEqual(unwrapText(w), { a: long, list: ['short'] });
});
