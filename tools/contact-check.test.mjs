// The contact and buy check of a built site: code finds dead ends, the
// specialist reads the rest, the director signs, faults go to who mends.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { contactDue, contactStep, contactTalks } from
  './lib/contact-check.mjs';
import { builtPages, deadEnds, waysOf } from './lib/contact-ways.mjs';

const page = (body) => `<html><head><style>a{}</style></head><body>${
  body}</body></html>`;

function order(pages) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'contact-'));
  for (const [file, body] of Object.entries(pages)) {
    fs.mkdirSync(path.join(dir, 'b', path.dirname(file)), { recursive: true });
    fs.writeFileSync(path.join(dir, 'b', file), page(body));
  }
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o1', client: 'Sample',
    ownSite: true, records: [{ artifact: 'website-build', buildDir: 'b' }] }));
  return file;
}
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const SITE = {
  'en/index.html': '<a href="tel:+97140000000">Call us</a>',
  'ar/index.html': '<a href="/ar/contact/">تواصل</a>',
  'en/menu.html': '<p>Our menu</p>',
};
/** A seat that answers by step; `sign` lists the director's answers. */
const seat = (findings, sign = [true], leads = []) => {
  const calls = [];
  const signs = [...sign];
  return { calls, jobsRoot: fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-')),
    ask: async (q) => {
      calls.push(q);
      const body = q.step === 'contact-sign'
        ? { sign: signs.shift(), why: 'a page was missed' }
        : { summary: 'Read.', findings, leads };
      return { text: JSON.stringify(body), costUsd: 0, model: 'fake' };
    } };
};
const run = (file, deps) => contactStep({ file, jobNumber: 'J-1', deps });

test('the ways of a page: calls, chats, forms, contact and buy', () => {
  const kinds = waysOf('<a href="tel:1">a</a><a href="mailto:a@b.co">b</a>'
    + '<a href="https://wa.me/9715">c</a><a href="/en/checkout">d</a>'
    + '<form></form><button>Add to cart</button><a href="/about">no</a>')
    .map((w) => w.kind);
  assert.deepEqual(kinds, ['phone', 'email', 'whatsapp', 'page', 'form',
    'buy']);
});

test('every page in every language is read; a dead end is found', () => {
  const file = order({ ...SITE, 'index.html':
    '<meta http-equiv="refresh" content="0;url=en/">', '404.html': 'x' });
  const pages = builtPages(path.join(path.dirname(file), 'b'));
  assert.deepEqual(pages.map((p) => p.page),
    ['ar/index.html', 'en/index.html', 'en/menu.html']);
  assert.deepEqual(deadEnds(pages).map((f) => f.page), ['en/menu.html']);
});

test('a dead end fails the build, on our own site too', async () => {
  const file = order(SITE);
  const deps = seat([]);
  const r = await run(file, deps);
  assert.equal(r.ok, false);
  assert.deepEqual(r.findings.map((f) => [f.page, f.owner]),
    [['en/menu.html', 'web-developer']]);
  const [entry] = read(file).contactChecks;
  assert.equal(entry.outcome, 'fail');
  assert.equal(entry.signedBy, 'creative-director');
  assert.equal(contactDue(read(file)), true);
});

test('words go to the copywriter; each owner has one talk', async () => {
  const file = order(SITE);
  await run(file, seat([{ page: 'en/index.html', problem: 'Vague call',
    evidence: 'It says Go', recommendation: 'Say Call us to book',
    owner: 'copywriter' }, { page: 'gone.html', problem: 'x',
    evidence: 'x', recommendation: 'x', owner: 'copywriter' }]));
  const talks = contactTalks(read(file).contactChecks[0]);
  assert.deepEqual(talks.map((t) => [t.channel, t.answerer]),
    [['contact-check', 'web-developer'], ['contact-check', 'copywriter']]);
  assert.match(talks[1].about, /^\[build 1\|b\|\] en\/index\.html: Vague/);
  assert.doesNotMatch(talks[1].words, /gone\.html/);
});

test('a build is read once; a passing one is not due', async () => {
  const file = order({ 'en/index.html': SITE['en/index.html'] });
  const deps = seat([]);
  assert.deepEqual(await run(file, deps), { ok: true });
  assert.deepEqual(await run(file, deps), { ok: true });
  assert.equal(deps.calls.length, 2);
  assert.equal(contactDue(read(file)), false);
});

test('an unsigned audit is asked once more, then nothing passes', async () => {
  const file = order({ 'en/index.html': SITE['en/index.html'] });
  const deps = seat([], [false, false]);
  const r = await run(file, deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /did not sign/);
  assert.match(deps.calls[2].task, /a page was missed/);
  assert.equal(read(file).contactChecks, undefined);
});

test('a missing summary is asked again, never written by code', async () => {
  const file = order({ 'en/index.html': SITE['en/index.html'] });
  const deps = seat([]);
  const ask = deps.ask;
  deps.ask = async (q) => {
    const made = await ask(q);
    return q.step === 'contact-sign' ? made
      : { ...made, text: '{"summary":"  ","findings":[]}' };
  };
  const r = await run(file, deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /no summary/);
  assert.match(deps.calls[1].task, /had no summary/);
  assert.deepEqual(deps.calls.map((q) => q.step),
    ['contact-check', 'contact-check']);
  assert.equal(read(file).contactChecks, undefined);
});

// The owner's rule of 24 December: the lists gather, the specialist judges.
test('a page that sells without any listed word passes', async () => {
  const file = order({ 'en/index.html':
    '<a href="https://shop.example/x">Shop now</a>',
  'ar/index.html': '<button>احجز</button>' });
  assert.deepEqual(deadEnds(builtPages(path.join(path.dirname(file), 'b'))),
    []);
  const deps = seat([], [true], [{ page: 'en/index.html', way: 'Shop now' },
    { page: 'ar/index.html', way: 'احجز' }]);
  assert.deepEqual(await run(file, deps), { ok: true });
  assert.match(deps.calls[0].task, /Shop now/);
});

test('a page with the words and no way to buy or contact fails', async () => {
  const bare = order({ 'en/index.html': '<p>Order now. Contact us.</p>' });
  const r = await run(bare, seat([]));
  assert.deepEqual(r.findings.map((f) => f.page), ['en/index.html']);
  const nav = order({ 'en/index.html':
    '<p>Buy today.</p><a href="/about">About</a>' });
  const said = await run(nav, seat([{ page: 'en/index.html', problem: 'No way',
    evidence: 'Only About', recommendation: 'Add one', owner:
    'web-developer' }]));
  assert.equal(said.ok, false);
});

test('a page left unanswered is asked again, then nothing passes', async () => {
  const file = order({ 'en/index.html': '<a href="/about">About</a>' });
  const deps = seat([]);
  const r = await run(file, deps);
  assert.match(r.message, /did not answer for: en\/index\.html/);
  assert.match(deps.calls[1].task, /left out en\/index\.html/);
  assert.equal(read(file).contactChecks, undefined);
});

