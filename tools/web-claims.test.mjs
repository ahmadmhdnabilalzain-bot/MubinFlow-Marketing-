// Plain page text carries no made-up quotation and no made-up result: a
// quotation with a person or role attached, a percentage or a count
// claimed as a result, each must be on the order's file word for word.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { claimTextFaults } from './lib/web-claims.mjs';

const on = { testimonials: [
  { quote: 'Seen the same week.', by: 'Sara M.', agreed: true },
  { quote: 'رأونا في الأسبوع نفسه.', by: 'مريم', agreed: true }],
words: ['Our patients wait 40% less than before.',
  'أكثر من 500 مريض منذ الافتتاح'] };
const page = (body) => `<html><head><style>a{width:100%}</style></head>`
  + `<body><main>${body}</main></body></html>`;
const said = (body, file = on) => claimTextFaults(page(body), file);

test('planted: a made-up quotation with a name or role is refused', () => {
  for (const body of [
    '<blockquote><p>Best clinic in Dubai.</p><cite>Ali K.</cite></blockquote>',
    '<figure><blockquote>Superb service here</blockquote><figcaption>'
      + 'Managing director</figcaption></figure>',
    '<p>"They changed our business" — Omar, founder</p>',
    '<p>Layla said “I would come back again”.</p>',
    '<p>«أفضل عيادة زرتها» - خالد</p>',
    '<p>"Seen the same week." — John Smith</p>',
    '<p>"Seen the very same week." — Sara M.</p>']) {
    assert.match(said(body).join(), /not a testimonial on file/, body);
  }
});

test('the client\'s own quotation, word for word, passes', () => {
  assert.deepEqual(said('<figure><blockquote><p>Seen the same week.</p>'
    + '</blockquote><figcaption><cite>Sara M.</cite></figcaption></figure>'
    + '<p>«رأونا في الأسبوع نفسه.» - مريم</p>'), []);
  // words in quotation marks with nobody attached are not a testimonial
  assert.deepEqual(said('<p>Press "Book now" to choose a time.</p>'), []);
});

test('planted: a made-up percentage or count of results is refused', () => {
  for (const body of ['<p>Get 40% more leads.</p>',
    '<p>Sales grew by 25% in a month.</p>', '<p>98% satisfaction</p>',
    '<p>Trusted by 1,200 happy customers.</p>', '<li>500+ projects</li>',
    '<p>3x faster replies</p>', '<p>زيادة 30٪ في المبيعات</p>',
    '<p>أكثر من ٩٠٠ عميل</p>']) {
    assert.match(said(body).join(), /result claimed.*not on file/, body);
  }
});

test('a result the client filed passes; other figures are not claims', () => {
  assert.deepEqual(said('<p>Our patients wait 40% less than before.</p>'
    + '<p>أكثر من ٥٠٠ مريض منذ الافتتاح</p>'), []);
  assert.deepEqual(said('<p>Open 24/7. Call +971 4 000 0000. Reply within '
    + '2 business days. Up to 5 users. Founded 2019. 20% off.</p>'), []);
});

test('no false hit on our seven built pages in both languages', () => {
  for (const lang of ['en', 'ar']) {
    const dir = `${LIVE}/build/${lang}`;
    const pages = fs.readdirSync(dir).filter((f) => f.endsWith('.html'));
    assert.equal(pages.length, 7, lang);
    for (const f of pages) {
      assert.deepEqual(claimTextFaults(fs.readFileSync(`${dir}/${f}`,
        'utf8'), { testimonials: [], words: [] }), [], `${lang}/${f}`);
    }
  }
});

test('the site build holds every page to it', () => {
  const maker = fs.readFileSync('tools/lib/website-build-maker.mjs', 'utf8');
  assert.equal(maker.match(/claimTextFaults\(/g)?.length, 2);
});

test('a block that will be left off is not what refuses the page', () => {
  const block = '<div data-mf-block="testimonials"><figure><blockquote>'
    + 'Best clinic ever.</blockquote><figcaption>Sam</figcaption></figure>'
    + '</div><p>Words</p>';
  assert.deepEqual(said(block, { testimonials: [], prices: [] }), []);
  // with testimonials on file the block stays, and is held to them
  assert.match(said(block).join(), /not a testimonial on file/);
});
