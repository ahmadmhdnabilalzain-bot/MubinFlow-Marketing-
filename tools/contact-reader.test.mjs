// A silent seat that answers later frees the order, whatever was asked;
// "stands" counts for one finding on one version of a page; an item of our
// own check says who asked and never stands among the client's. USD 0.
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { releaseRow } from './lib/talk-release.mjs';
import { talkProblems } from './lib/talks.mjs';
import { FAULT, read, site } from './lib/contact-testkit.mjs';

const NO = { sign: false, why: 'a page was missed' };
const YES = { settled: true, words: 'It does.' };
const stands = { stands: true, words: 'It stands as it is.' };

/** Each ask kind brought to its silence: `run` leaves it held, `good` is
 * what the seat says once it answers. */
const KINDS = {
  audit: { step: 'contact-check', good: undefined },
  sign: { step: 'contact-sign', good: undefined },
  're-sign': { step: 'contact-sign', first: NO, good: { sign: true } },
  word: { step: 'contact-word', first: NO, sign: true, good: undefined },
  // the director refuses, and the specialist is silent on reading again
  're-read': { step: 'contact-check', refused: true, good: undefined },
  // the director never signs, so the talk goes up and one above is silent
  rule: { step: 'contact-rule', argued: true, good: stands },
  have: { step: 'contact-have', argued: true,
    good: { confirmed: true, words: 'I have it' } },
  fix: { step: 'contact-confirm', good: YES, built: true },
  ruled: { step: 'ruled', good: YES, ruling: true },
};

async function silent(kind) {
  const k = KINDS[kind];
  const said = {};
  const w = site({ said, findings: k.built || k.ruling ? [FAULT] : [] });
  if (k.ruling) {
    await w.toRuling();
    w.page('Call us, mended');
    w.next();
  } else if (k.built) {
    await w.run();
    w.page('Call us, mended');
    w.next();
  }
  // the mended page holds no fault to report anew
  if (k.built || k.ruling) {
    w.said['contact-check'] = { summary: 'Read.', findings: [], leads: [] };
  }
  let muted = true;
  let signs = 0;
  if (k.sign) {
    w.said['contact-sign'] = () => {
      signs += 1;
      return signs > 1 ? { sign: true } : NO;
    };
  }
  w.said[k.step] = () => {
    if (k.first && !k.sign) {
      signs += 1;
      if (signs === 1) return k.first;
    }
    if (muted) return '';
    return k.good;
  };
  if (k.sign) w.said[k.step] = () => (muted ? '' : k.good);
  if (k.argued) {
    w.said['contact-sign'] = NO;
    if (k.step !== 'contact-rule') w.said['contact-rule'] = stands;
  }
  if (k.refused) {
    let reads = 0;
    let asks = 0;
    w.said['contact-sign'] = () => {
      asks += 1;
      return asks > 1 ? { sign: true } : NO;
    };
    w.said[k.step] = () => {
      reads += 1;
      return reads > 1 && muted ? '' : undefined;
    };
  }
  const out = await w.run();
  assert.equal(out.code, 'held', `${kind}: ${JSON.stringify(out)}`);
  assert.ok(w.rows().length >= 1, `${kind}: no row`);
  return { w, unmute: () => { muted = false; } };
}

/** Two clean runs after the yes: no paid call in either. */
async function boughtNothing(w, kind) {
  for (const n of [1, 2]) {
    const before = w.calls.length;
    await w.run();
    assert.deepEqual(w.calls.slice(before).map((c) => c.step), [],
      `${kind}: rerun ${n} bought`);
  }
}

function free(w, kind, out) {
  assert.notEqual(out.code, 'held', `${kind}: ${out.message}`);
  assert.equal(w.rows().length, 0, `${kind}: a row stays`);
}

for (const kind of Object.keys(KINDS)) {
  test(`${kind}: released, it answers and the order is free`, async () => {
    const { w, unmute } = await silent(kind);
    unmute();
    for (const r of w.rows()) {
      await releaseRow(w.file, 'J-1', { matter: r.matter, by:
        'account-manager', words: 'Ask again.' });
    }
    let out = await w.run();
    if (kind === 'fix' || kind === 'ruled') out = await w.run();
    free(w, kind, out);
    assert.deepEqual(talkProblems(w.talks()), [], kind);
    await boughtNothing(w, kind);
  });

  if (kind !== 'rule') test(`${kind}: woken by the clock, the same`,
    async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
    const { w, unmute } = await silent(kind);
    unmute();
    t.mock.timers.tick(11 * 60_000);
    let out = await w.run();
    if (kind === 'fix' || kind === 'ruled') out = await w.run();
    free(w, kind, out);
    assert.deepEqual(talkProblems(w.talks()), [], kind);
    await boughtNothing(w, kind);
  });
}

test('two talks changed at the same time both stay', async () => {
  const { talkList } = await import('./lib/contact-talks-file.mjs');
  const w = site();
  const one = talkList(w.file);
  const two = talkList(w.file);
  one.talks.push({ id: 'a', turns: [] });
  two.talks.push({ id: 'b', turns: [] });
  one.save();
  two.save();
  one.save();
  assert.deepEqual(w.talks().map((x) => x.id).sort(), ['a', 'b']);
});

/** A judgement ruled to stand on the page as it is. */
async function standing() {
  const w = site({ said: { 'contact-rule': stands } });
  await w.step();
  for (let n = 0; n < 6 && !w.talks().some((x) => x.stands === true
    && x.state === 'confirmed'); n += 1) {
    w.next();
    await w.step();
  }
  assert.ok(w.talks().some((x) => x.stands === true));
  return w;
}

test('"stands" lets the same page go with that judgement', async () => {
  const w = await standing();
  w.next();
  assert.deepEqual(await w.step(), { ok: true });
});

test('"stands" does not cover another fault on a changed page', async () => {
  const w = await standing();
  w.page('Go');
  const { writeFileSync } = await import('node:fs');
  const path = (await import('node:path')).default;
  writeFileSync(path.join(w.dir, 'b', 'en', 'index.html'),
    '<body><button>Join our newsletter</button></body>');
  w.said['contact-check'] = { summary: 'Read.', leads: [], findings: [
    { ...FAULT, problem: 'The only button opens a newsletter' }] };
  w.next();
  const r = await w.step();
  assert.equal(r.ok, false, 'the new fault passed with no talk');
  assert.ok(w.talks().some((x) => x.state !== 'confirmed'), 'no talk');
  assert.ok(read(w.file));
});

test('who asked is told at the prompt and in the filed document',
  async () => {
    const { pointsOf } = await import('./lib/site-copy-points.mjs');
    const { revised } = await import('./lib/site-revise.mjs');
    const { withAsks } = await import('./lib/make-site-docs.mjs');
    const talk = 'contact-check:copywriter@1|b|';
    const whole = 'en/index.html: Vague call. The manager ruled: Plain words.';
    const order = { contactTalks: [{ id: talk, said: whole }] };
    const before = { version: 1, ledger: [], openItems: [
      { item: `Our contact check asks: Vague call (talk ${talk})`,
        owner: 'copywriter' },
      { item: 'The client asks: Say Dubai first', owner: 'account-manager' }] };
    assert.deepEqual(pointsOf(before, order).map((p) => p.text), [
      `Our contact check asks: ${whole}`,
      'The client asks: Say Dubai first']);
    assert.deepEqual(withAsks({}, before, order), {
      clientAsks: ['Say Dubai first'], ourContactCheckAsks: [whole] });
    let asked = '';
    const done = 'The call now says what it does.';
    const seat = async (spec) => {
      asked = spec.task;
      return JSON.stringify({ answers: ['client-1', 'client-2']
        .map((point) => ({ point, done })) });
    };
    const { mkdtempSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const { document } = await revised({ seat, order,
      cacheDir: mkdtempSync(`${tmpdir()}/who-`) }, {}, before,
    { document: { envelope: { artifact: 'website-copy', openItems: [] },
      body: {} } });
    assert.match(asked, /client-1: Our contact check asks: en\/index/);
    assert.match(asked, /The manager ruled: Plain words\./);
    assert.ok(!/The client asks: en\/index/.test(asked));
    const [ours, theirs] = document.envelope.openItems;
    assert.deepEqual(ours, { owner: 'cro-specialist',
      item: `Our contact check is answered on talk ${talk}.` });
    assert.equal(theirs.owner, 'client');
    assert.equal(order.contactTalks[0].answered, done);
  });

const AGAINST = { ruled: { settled: false, words: 'not yet' } };
const rowsOfRuling = (w) => w.rows()
  .filter((r) => r.matter === w.ruled().id);

/** Three runs of the build at hand: the ruling's row stands after each. */
async function threeRuns(w, what) {
  for (const n of [1, 2, 3]) {
    await w.run();
    assert.equal(rowsOfRuling(w).length, 1, `${what}, run ${n}`);
  }
}

for (const [name, change] of Object.entries({
  'an unchanged page': () => {},
  'a page nobody can say changed': (w) => w.page('<span>Go</span>'),
  'a changed page not yet what was ruled': (w) => w.page('Press'),
})) {
  test(`a ruling not met keeps its row: ${name}`, async () => {
    const w = site({ said: { ...AGAINST } });
    await w.toRuling();
    await threeRuns(w, 'as ruled');
    change(w);
    for (const n of [1, 2, 3]) {
      w.next();
      await threeRuns(w, `build ${n}`);
    }
    // meeting the ruling closes that very row
    w.said.ruled = { settled: true, words: 'It does.' };
    w.said['contact-check'] = { summary: 'Read.', findings: [], leads: [] };
    w.page('Call us, as ruled');
    w.next();
    const out = await w.run();
    assert.ok(w.ruled().acted, 'not acted on');
    assert.deepEqual(w.rows(), [], out.message);
  });
}
