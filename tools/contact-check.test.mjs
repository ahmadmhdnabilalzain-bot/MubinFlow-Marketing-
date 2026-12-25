// The contact and buy check of a built site: code finds dead ends, the
// specialist reads the rest, the director signs, faults go to who mends.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { contactDue, contactStep } from './lib/contact-check.mjs';
import { talkProblems } from './lib/talks.mjs';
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
const json = (body) => ({ text: JSON.stringify(body), costUsd: 0,
  model: 'fake' });
/** Seats answering by step. `sign`: the director's answers in turn;
 * `fixed`: the specialist's on a mended page; `have`: each side's. */
const seat = (findings, { sign = [], fixed = [], have = [],
  proceed = true, leads = [] } = {}) => {
  const calls = [];
  const take = (list, other) => (list.length ? list.shift() : other);
  const q = [[...sign], [...fixed], [...have]];
  return { calls, jobsRoot: fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-')),
    ask: async (a) => {
      calls.push(a);
      if (a.step === 'contact-sign') {
        return json(take(q[0], { sign: true }));
      }
      if (a.step === 'contact-confirm') {
        return json(take(q[1], { settled: true, words: 'I accept it' }));
      }
      // the mender's own line, then the opener's own yes on it
      if (a.step === 'contact-word') {
        return /names no fault/.test(a.task)
          ? json({ settled: true, words: 'I accept it' })
          : { text: 'I read the pages again.' };
      }
      if (a.step === 'contact-rule') {
        return json({ proceed, words: 'File it as it is.' });
      }
      if (a.step === 'contact-have') {
        return json(take(q[2], { confirmed: true, words: 'I have it' }));
      }
      return json({ summary: 'Read.', findings, leads });
    } };
};
const NO = { sign: false, why: 'a page was missed' };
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

const VAGUE = { page: 'en/index.html', problem: 'Vague call',
  evidence: 'It says Go', recommendation: 'Say Call us to book',
  owner: 'copywriter' };
const talksOf = (file) => read(file).contactTalks;
const rebuild = (file) => {
  const dir = path.dirname(file);
  fs.cpSync(path.join(dir, 'b'), path.join(dir, 'b2'), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ ...read(file),
    records: [{ artifact: 'website-build', buildDir: 'b2' }] }));
};

test('each owner of a finding gets a talk, held until mended', async () => {
  const file = order({ 'en/index.html': SITE['en/index.html'] });
  await run(file, seat([VAGUE, { ...VAGUE, page: 'gone.html' }]));
  const [talk, ...more] = talksOf(file);
  assert.deepEqual([talk.channel, talk.asker, talk.to, talk.state,
    more.length], ['contact-check', 'cro-specialist', 'copywriter', 'open',
    0]);
  assert.doesNotMatch(talk.question, /gone\.html/);
  assert.match(talkProblems(talksOf(file))[0], /not confirmed/);
  rebuild(file);
  assert.deepEqual(await run(file, seat([])), { ok: true });
  const [done] = talksOf(file);
  assert.equal(done.state, 'confirmed');
  assert.ok(done.turns.some((t) => t.kind === 'confirm'
    && t.by === 'cro-specialist' && t.text === 'I accept it'));
});

test('a fault not mended stays open whatever the build says', async () => {
  const file = order({ 'en/index.html': SITE['en/index.html'] });
  await run(file, seat([VAGUE]));
  rebuild(file);
  const r = await run(file, seat([], { fixed: [
    { settled: false, words: 'still says Go' }] }));
  assert.equal(r.ok, false);
  assert.match(r.message, /not confirmed/);
  assert.equal(talksOf(file)[0].state, 'open');
});

test('a dead end is code\'s fact, not the specialist\'s word', async () => {
  const file = order(SITE);
  const r = await run(file, seat([]));
  const [entry] = read(file).contactChecks;
  assert.deepEqual(entry.facts.map((f) => [f.page, f.by]),
    [['en/menu.html', 'code']]);
  assert.deepEqual(entry.audit.findings, []);
  assert.equal(entry.outcome, 'fail');
  assert.deepEqual(r.findings.map((f) => f.page), ['en/menu.html']);
  assert.deepEqual(talksOf(file) ?? [], []);
});

test('a build is read once; a passing one is not due', async () => {
  const file = order({ 'en/index.html': SITE['en/index.html'] });
  const deps = seat([]);
  assert.deepEqual(await run(file, deps), { ok: true });
  assert.deepEqual(await run(file, deps), { ok: true });
  assert.equal(deps.calls.length, 2);
  assert.equal(contactDue(read(file)), false);
});

const ONE = { 'en/index.html': SITE['en/index.html'] };

test('a refused signature is a talk; a yes closes it', async () => {
  const file = order(ONE);
  const deps = seat([], { sign: [NO] });
  assert.deepEqual(await run(file, deps), { ok: true });
  const [talk] = talksOf(file);
  assert.deepEqual([talk.asker, talk.to, talk.state],
    ['creative-director', 'cro-specialist', 'confirmed']);
  assert.match(deps.calls.filter((c) => c.step === 'contact-check')[1].task,
    /a page was missed/);
  assert.equal(read(file).contactChecks[0].signedBy, 'creative-director');
});

test('after three rounds the Managing Director rules', async () => {
  const file = order(ONE);
  const r = await run(file, seat([], { sign: [NO, NO, NO, NO] }));
  assert.deepEqual(r, { ok: true });
  const [talk] = talksOf(file);
  assert.equal(talk.ruler, 'managing-director');
  assert.equal(talk.state, 'confirmed');
  assert.equal(read(file).contactChecks[0].signedBy, 'managing-director');
});

/** Builds again and again, the specialist never content, to a ruling. */
async function untilRuled(proceed) {
  const file = order({ 'en/index.html': SITE['en/index.html'] });
  const fault = { page: 'en/index.html', problem: 'Vague call',
    evidence: 'Go', recommendation: 'Say Call us', owner: 'copywriter' };
  const no = { settled: false, words: 'still vague' };
  let last;
  for (let n = 0; n < 6; n += 1) {
    const o = read(file);
    if (n) o.records.push({ artifact: 'website-build', buildDir: 'b' });
    fs.writeFileSync(file, JSON.stringify(o));
    last = await run(file,
      seat([fault], { fixed: [no, no, no], proceed }));
  }
  return { last, talks: talksOf(file) };
}

test('a ruling to proceed lets the next build go with that fault',
  async () => {
    const { last, talks } = await untilRuled(true);
    assert.ok(talks.some((t) => t.ruler && t.state === 'confirmed'));
    assert.deepEqual(last, { ok: true });
  });

test('a ruling to stop keeps that fault open on the next build',
  async () => {
    const { last } = await untilRuled(false);
    assert.equal(last.ok, false);
    assert.equal(last.findings[0].page, 'en/index.html');
  });

test('a ruling to stop refuses the signature', async () => {
  const file = order(ONE);
  const r = await run(file,
    seat([], { sign: [NO, NO, NO, NO], proceed: false }));
  assert.equal(r.ok, false);
  assert.match(r.message, /signature was stopped/);
  assert.equal(read(file).contactChecks, undefined);
});

test('a no after the ruling closes nothing', async () => {
  const file = order(ONE);
  const r = await run(file, seat([], { sign: [NO, NO, NO, NO],
    have: [{ confirmed: false, words: 'I do not accept it' }] }));
  assert.equal(r.ok, false);
  assert.match(r.message, /not confirmed/);
  const [talk] = talksOf(file);
  assert.equal(talk.state, 'answered');
  assert.ok(talk.turns.some((t) => t.text === 'I do not accept it'));
  assert.equal(read(file).contactChecks, undefined);
});

test('a refusal without words is asked again, then refused', async () => {
  const file = order(ONE);
  const deps = seat([], { sign: [{ sign: false }, { sign: false }] });
  const r = await run(file, deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /without a reason/);
  assert.equal(deps.calls.filter((c) => c.step === 'contact-sign').length, 2);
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


// The owner's rule of 24 December: the lists gather, the specialist judges.
test('a page that sells without any listed word passes', async () => {
  const file = order({ 'en/index.html':
    '<a href="https://shop.example/x">Shop now</a>',
  'ar/index.html': '<button>احجز</button>' });
  assert.deepEqual(deadEnds(builtPages(path.join(path.dirname(file), 'b'))),
    []);
  const deps = seat([], { leads: [{ page: 'en/index.html', way: 'Shop now' },
    { page: 'ar/index.html', way: 'احجز' }] });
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

