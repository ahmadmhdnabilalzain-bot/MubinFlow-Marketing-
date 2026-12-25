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
import { claimsNote, onFileOf } from './lib/web-facts.mjs';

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

test('with none on file the block is left off and the page still builds',
  async () => {
    for (const [id, onFile] of [['testimonials', {}], ['price-table', {}],
      ['price-table', null]]) {
      const { r } = await build(id, 'en', INNER[id](t), undefined, onFile);
      assert.equal(r.ok, true, JSON.stringify(r.faults));
      assert.doesNotMatch(r.html, /data-plan|<blockquote|AED|data-mf-block/);
      assert.match(r.notes.join(), new RegExp(`${id}: left off`));
    }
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
  const quoted = [{ quote: 'Good', by: 'A', agreed: true }];
  assert.deepEqual(onFileOf({ intake: { file: put('a.json',
    { testimonials: quoted }) } }).testimonials, quoted);
  assert.deepEqual(onFileOf({ intake: { kind: 'chat', file: put('b.json',
    { floor: { prices: { value: ON_FILE.prices } } }) } }).prices,
  ON_FILE.prices);
  // free text is not a filed quote
  assert.deepEqual(onFileOf({ intake: { file: put('c.json',
    { testimonials: 'people love us' }) } }).testimonials, []);
  assert.deepEqual(onFileOf({}), { testimonials: [], prices: [],
    words: [] });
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

test('a chat answer is filed only in the asked form, with agreement', () => {
  const said = (testimonials, prices) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-'));
    const file = path.join(dir, 'i.json');
    fs.writeFileSync(file, JSON.stringify({ floor: {
      testimonials: { value: testimonials }, prices: { value: prices } } }));
    return onFileOf({ intake: { kind: 'chat', file } });
  };
  const got = said('"Seen the same week." - Sara M. (agreed); "No consent '
    + 'here" - Ali; «إجابات واضحة.» - مريم (وافق)', 'Check-up: AED 150; '
    + 'Cleaning: 250 AED a visit\nفحص: 150 درهم؛ call us for more');
  assert.deepEqual(got.testimonials.map((q) => [q.quote, q.by]),
    [['Seen the same week.', 'Sara M.'], ['إجابات واضحة.', 'مريم']]);
  assert.deepEqual(got.prices.map((p) => [p.item, p.price]),
    [['Check-up', 'AED 150'], ['Cleaning', '250 AED a visit'],
      ['فحص', '150 درهم']]);
  for (const none of ['none', 'لا يوجد', 'people love us', '']) {
    const got2 = said(none, none);
    assert.deepEqual([got2.testimonials, got2.prices], [[], []]);
  }
  assert.deepEqual(onFileOf({ intake: {} }).testimonials, []);
});

test('the maker is told what is on file, or to leave the blocks out', () => {
  assert.match(claimsNote({ testimonials: [], prices: [] }),
    /no testimonials block.*no price-table block/s);
  assert.match(claimsNote(ON_FILE), /Mariam A\..*Check-up: AED 150/s);
});

test('the website intake asks for both, or none, in both languages', () => {
  const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
  const set = read('org/intake/website.json');
  const words = read('org/client-arabic/groups/intake-website.json');
  const asked = set.stages.flatMap((s) => s.questions);
  for (const id of ['testimonials', 'prices']) {
    const q = asked.find((x) => x.id === id);
    assert.equal(q?.required, true, id);
    assert.match(q.en.join(' '), /Say none/, id);
    assert.ok(words.en[`q.${id}`] && words.ar[`q.${id}`], id);
  }
});

