// Privacy and Terms in the whole-site build: the client's own text, in
// its order, and no Arabic page when there is no Arabic original.
import assert from 'node:assert/strict';
import test from 'node:test';
import { sitePlanOf } from './lib/site-build/inputs.mjs';
import { targets } from './lib/site-build/compose.mjs';
import { legalBody } from './lib/site-build/legal.mjs';
import { parseLegal } from './lib/site-build/copy-parse.mjs';
import { bluf } from './lib/seo-geo-g-content.mjs';

const TEXT = '## Privacy Policy\n\nWe keep <what> you send.\n\n---\n\n'
  + '## Your data\n\n- one\n- two\n\nAsk us.';

test('a title line of its own is the heading, printed once', () => {
  const doc = parseLegal(TEXT, 'Privacy Policy');
  const out = legalBody(doc);
  assert.equal(out.match(/Privacy Policy/g).length, 1);
  assert.match(out, /<h1>Privacy Policy<\/h1>/);
  assert.match(out, /&lt;what&gt;/);
  assert.match(out, /<ul>\n<li>one<\/li>\n<li>two<\/li>\n<\/ul>\n<p>Ask/);
});

test('English-only legal text makes no Arabic page', () => {
  const seo = { titleEn: 'a', titleAr: 'ب' };
  const two = (h) => ({ english: `# ${h}\n\nx`, arabic: `# ${h}\n\nx` });
  const plan = sitePlanOf({ pages: [{ name: 'Home' }, { name: 'Privacy' }],
    languages: { languages: ['English', 'Arabic'] } },
  { pages: [{ path: '/', heading: 'Home', seo, ...two('Home') },
    { path: '/privacy', heading: 'Privacy', seo, englishOnly: true,
      english: TEXT, arabic: 'notice' }] });
  assert.deepEqual(plan.faults, []);
  assert.deepEqual(targets(plan).map((t) => t.file),
    ['en/index.html', 'ar/index.html', 'en/privacy.html']);
});

test('no answer block is asked of a legal page', () => {
  const page = (url) => ({ url, p: { headings: [{ level: 1, text: 't',
    answer: null }] } });
  const site = { pages: [page('https://a.ae/en/privacy.html'),
    page('https://a.ae/en/about.html')] };
  const out = bluf(site).map((p) => p.where).join(' ');
  assert.doesNotMatch(out, /privacy/);
  assert.match(out, /about/);
});
