// A testimonial or a price on a built page is only ever the client's own
// on file: with none, or with other words or another figure, the block
// refuses to place and says what is missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, FILES, INNER, ON_FILE, pageOf, WORDS }
  from './live/web-sections/kit.mjs';
import { assemble } from './lib/web-assemble.mjs';
import { onFileOf } from './lib/web-facts.mjs';

const said = async (id, inner, onFile = ON_FILE, lang = 'en') => {
  const { r } = await build(id, lang, inner, undefined, onFile);
  return r.ok ? '' : r.faults.join(' | ');
};
const t = WORDS.en;
const quote = (q, by) => `<h2>Said</h2><figure><blockquote><p>${q}</p>`
  + `</blockquote><figcaption><cite>${by}</cite></figcaption></figure>`;
const plan = (item, price) => `<ul><li data-plan><h3>${item}</h3>`
  + `<p data-price>${price}</p></li></ul>`;

test('the client\'s own quotes and prices place, in both languages',
  async () => {
    for (const lang of ['en', 'ar']) {
      for (const id of ['testimonials', 'price-table']) {
        assert.equal(await said(id, INNER[id](WORDS[lang]), ON_FILE, lang),
          '', `${id} ${lang}`);
      }
    }
  });

test('with none on file the block refuses and says what is missing',
  async () => {
    assert.match(await said('testimonials', INNER.testimonials(t), {}),
      /holds no client testimonial on file.*intake field "testimonials"/);
    assert.match(await said('price-table', INNER['price-table'](t), {}),
      /holds no client price on file.*intake field "prices"/);
    assert.match(await said('price-table', INNER['price-table'](t),
      null), /no client price on file/);
  });

test('a made-up, altered or re-attributed quote is refused', async () => {
  const own = ON_FILE.testimonials[0];
  for (const [q, by] of [['Best clinic in Dubai!', 'Sara'],
    ['They saw my son', own.by], [own.quote, 'Someone Else']]) {
    assert.match(await said('testimonials', quote(q, by)),
      /is not a testimonial on file/, q);
  }
  assert.match(await said('testimonials', `${quote(own.quote, own.by)}`
    + '<p>Loved by everyone</p>'), /only headings and figures/);
  assert.match(await said('testimonials', quote(own.quote, own.by)
    .replace('<h2>Said</h2>', '<h2>Rated 4.9</h2>')), /a figure or a quote/);
});

test('a price that is not the one on file is refused', async () => {
  assert.equal(await said('price-table', plan('Check-up', 'AED 150')), '');
  for (const [item, price] of [['Check-up', 'AED 99'],
    ['Whitening', 'AED 150'], ['Check-up', 'AED 1500']]) {
    assert.match(await said('price-table', plan(item, price)),
      /is not a price on file/, `${item} ${price}`);
  }
  assert.match(await said('price-table', `${plan('Check-up', 'AED 150')}`
    + '<p>was AED 300</p>'), /amount "AED 300" is not on file/);
});

test('an amount or a quotation in another section is held to the file',
  async () => {
    const hero = (line) => `<h2>${t.h}</h2><p>${line}</p>`
      + '<a href="#blk">Book</a>';
    assert.equal(await said('hero', hero('Seen the same week.')), '');
    assert.match(await said('hero', hero('From AED 49')), /not on file/);
    assert.match(await said('hero', hero('من ٥٠ درهم')), /not on file/);
    assert.match(await said('faq', INNER.faq(t).replace('<p>',
      '<blockquote>Great</blockquote><p>')), /a quotation belongs/);
  });

test('each section says what its markup lacks', async () => {
  const want = { hero: /one h1 or h2/, 'process-steps': /at least 2 <li>/,
    faq: /at least 2 <details>/, 'site-footer': /at least one link/,
    'contact-location': /<address>/, 'compare-table': /<thead>/ };
  for (const [id, re] of Object.entries(want)) {
    assert.match(await said(id, '<p>Words</p>'), re, id);
  }
});

test('the order\'s file is read from a recorded or a chat intake', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'facts-'));
  const put = (n, v) => { const f = path.join(dir, n);
    fs.writeFileSync(f, JSON.stringify(v)); return f; };
  const quoted = [{ quote: 'Good', by: 'A' }];
  assert.deepEqual(onFileOf({ intake: { file: put('a.json',
    { testimonials: quoted }) } }).testimonials, quoted);
  assert.deepEqual(onFileOf({ intake: { kind: 'chat', file: put('b.json',
    { floor: { prices: { value: ON_FILE.prices } } }) } }).prices,
  ON_FILE.prices);
  // free text is not a filed quote
  assert.deepEqual(onFileOf({ intake: { file: put('c.json',
    { testimonials: 'people love us' }) } }).testimonials, []);
  assert.deepEqual(onFileOf({}), { testimonials: [], prices: [] });
});

test('a whole page of sections is not refused as too many blocks that draw',
  async () => {
    const ids = ['bento-grid', 'card-rail', 'hero', 'price-table',
      'testimonials', 'process-steps', 'faq', 'site-footer',
      'contact-location', 'compare-table'];
    const html = pageOf('faq', 'en', '').replace(
      /<div data-mf-block="faq"[^>]*><\/div>/, ids.map((id) =>
        `<div data-mf-block="${id}">${INNER[id](WORDS.en)}</div>`).join(''));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'whole-'));
    fs.mkdirSync(path.join(dir, 'assets'));
    for (const f of FILES) fs.writeFileSync(path.join(dir, f), 'x');
    const r = await assemble(html, { dir, files: FILES, onFile: ON_FILE });
    assert.equal(r.ok, true, JSON.stringify(r.faults));
  });
