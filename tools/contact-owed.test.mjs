// A talk that is open, held or owed comes before every road out of the
// contact check: nothing passes over it. USD 0.
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { contactDue } from './lib/contact-check.mjs';
import { ruledOn } from './lib/contact-talk.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { stateOf } from './lib/website-state.mjs';
import { FAULT, read, site } from './lib/contact-testkit.mjs';

const NOTHING = { summary: 'Read.', findings: [], leads: [] };
const approveStep = (w) => stateOf({ ...read(w.file), ownSite: true,
  signed: ['website-build'] }, w.file).step;
const passes = (w) => (read(w.file).contactChecks ?? [])
  .filter((c) => c.outcome === 'pass');

/** Three runs and one 30 hours on: each still owed, none a pass. */
async function stillOwed(t, w, what) {
  for (const n of [1, 2, 3, '+30 h']) {
    if (n === '+30 h') t.mock.timers.tick(30 * 3_600_000);
    const out = await w.run();
    assert.notEqual(out.ok, true, `${what}, run ${n}: passed`);
    assert.equal(contactDue(read(w.file)), true, `${what}, run ${n}: due`);
    assert.equal(w.rows().length, 1, `${what}, run ${n}: rows`);
    assert.notEqual(approveStep(w), 'approve', `${what}, run ${n}`);
  }
  assert.deepEqual(passes(w), [], `${what}: a pass is filed`);
}

const GONE = {
  'the audit finds nothing': () => {},
  'the page is renamed': (w) => fs.renameSync(
    path.join(w.dir, 'b', 'en', 'index.html'),
    path.join(w.dir, 'b', 'en', 'home.html')),
};
for (const [name, change] of Object.entries(GONE)) {
  test(`no pass over a ruling still owed: ${name}`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
    const w = site();
    await w.toRuling();
    w.said['contact-check'] = NOTHING;
    change(w);
    w.next();
    await stillOwed(t, w, name);
    // met: the asker says so of the pages as they now are
    w.said.ruled = { settled: true, words: 'It does.' };
    if (name === 'the audit finds nothing') w.page('Call us, as ruled');
    else {
      fs.writeFileSync(path.join(w.dir, 'b', 'en', 'home.html'),
        '<body><a href="tel:+97140000000">Call us, as ruled</a></body>');
    }
    w.next();
    assert.deepEqual(await w.run(), { ok: true });
    assert.equal(contactDue(read(w.file)), false);
    assert.equal(w.rows().length, 0);
  });
}

const DEV = { ...FAULT, problem: 'The button is hidden',
  recommendation: 'Show the button', owner: 'web-developer' };

test('one yes closes one talk, however alike the rulings', async () => {
  const w = site({ findings: [FAULT, DEV] });
  await w.toRuling();
  const owedNow = () => w.talks().filter((t) => t.stands === false
    && !t.acted);
  for (let n = 0; n < 6 && owedNow().length < 2; n += 1) {
    w.next();
    await w.step();
  }
  assert.equal(owedNow().length, 2, 'two rulings are owed');
  let asked = 0;
  const tasks = [];
  w.said.ruled = (a) => {
    asked += 1;
    tasks.push(a.task);
    return { settled: asked === 1, words: asked === 1 ? 'Met.' : 'Not yet.' };
  };
  w.page('Call us');
  w.next();
  await w.run();
  assert.equal(asked, 2, 'each talk is asked of');
  assert.equal(owedNow().length, 1);
  assert.equal(w.rows().length, 1);
  for (const words of [/Vague call/, /The button is hidden/]) {
    assert.equal(tasks.filter((x) => words.test(x)).length, 1);
  }
});

/** A judgement ruled to stand on a page nobody touches after. */
async function standing() {
  const w = site({ said: { 'contact-rule': { stands: true,
    words: 'The call is fine as written.' } } });
  for (let n = 0; n < 6 && !w.talks().some((t) => t.stands === true
    && t.state === 'confirmed'); n += 1) {
    await w.run();
    w.next();
  }
  return w;
}
const PRICE = { ...FAULT, problem: 'The price is hidden behind three menus',
  evidence: 'menu', recommendation: 'Show the price on this page' };

test('"stands" lets go the ruled finding, not the next one', async () => {
  const w = await standing();
  w.said['contact-check'] = { summary: 'Read.', leads: [],
    findings: [PRICE] };
  const out = await w.run();
  assert.notEqual(out.ok, true, 'the other finding passed');
  assert.ok(w.talks().some((t) => t.state !== 'confirmed'), 'no talk');
});

test('the same words with another fault are a new finding', async () => {
  const w = await standing();
  w.said['contact-check'] = { summary: 'Read.', leads: [], findings: [
    { ...FAULT, problem:
      'The button starts a phone call, not the booking the shop sells' }] };
  const out = await w.run();
  assert.notEqual(out.ok, true, 'the other fault passed');
  assert.ok(w.talks().some((t) => t.state !== 'confirmed'), 'no talk');
});

test('"stands" lets the very finding go, however punctuated', async () => {
  const w = await standing();
  w.said['contact-check'] = { summary: 'Read.', leads: [], findings: [
    { ...FAULT, problem: 'vague call!', evidence: '"go."',
      recommendation: 'Another way to say it' }] };
  assert.deepEqual(await w.run(), { ok: true });
});

for (const [name, answer] of [['throws', () => {
  throw new Error('the ruler is down');
}], ['says nothing', ''], ['says a dash', '-']]) {
  test(`a ruler who ${name}: one row at once, asked on the clock`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
      const w = site({ findings: [], said: {
        'contact-sign': { sign: false, why: 'a page was missed' },
        'contact-rule': answer } });
      const out = await w.run();
      assert.equal(out.code, 'held');
      assert.equal(out.held[0].clock, true);
      assert.equal(w.count('contact-rule'), 1);
      for (const at of [10, 60, 360, 720, 1860]) {
        t.mock.timers.setTime(Date.UTC(2027, 0, 1) + at * 60_000);
        await w.step();
        assert.equal(w.rows().length, 1, `rows at ${at} min`);
      }
      assert.equal(w.count('contact-rule'), 6);
      w.said['contact-rule'] = { stands: true, words: 'File it.' };
      t.mock.timers.tick(7 * 3_600_000);
      assert.deepEqual(await w.run(), { ok: true });
      assert.equal(w.rows().length, 0);
    });
}

test('every standing ruling reaches the maker', () => {
  const t = { turns: [{ kind: 'ruling', text: 'First.' },
    { kind: 'ruling', text: 'Second.' }] };
  assert.equal(ruledOn(t), 'First.\nSecond.');
  assert.equal(ruledOn({ turns: [] }), '');
});

test('a silent asker on a changed page: one row, the clock\'s', async () => {
  const w = site();
  await w.toRuling();
  w.said.ruled = '';
  w.page('Call us, mended');
  w.next();
  for (const n of [1, 2, 3]) {
    const out = await w.run();
    assert.equal(w.rows().length, 1, `run ${n}`);
    assert.equal(out.held[0].clock, true, `run ${n}`);
  }
});

/** The talk `pick` chooses, changed on file as the shared road would. */
function onFile(w, pick, change) {
  const order = read(w.file);
  order.contactTalks = order.contactTalks.map((t) => (pick(t)
    ? change(t) : t));
  fs.writeFileSync(w.file, JSON.stringify(order));
}

/** Three runs: held, one row, nothing bought, no road to approval. */
async function heldFree(w, what) {
  const before = w.calls.length;
  for (const n of [1, 2, 3]) {
    const out = await w.run();
    assert.notEqual(out.ok, true, `${what}, run ${n}: passed`);
    assert.equal(w.rows().length, 1, `${what}, run ${n}: rows`);
    assert.equal(contactDue(read(w.file)), true, `${what}, run ${n}`);
    assert.notEqual(approveStep(w), 'approve', `${what}, run ${n}`);
  }
  assert.equal(w.calls.length, before, `${what}: bought`);
}

test('a talk ended as stopped never passes', async () => {
  const w = site();
  await w.toRuling();
  const { id } = w.ruled();
  onFile(w, (t) => t.id === id, (t) => ({ ...t,
    stopped: new Date().toISOString() }));
  await heldFree(w, 'stopped');
  w.said['contact-check'] = NOTHING;
  w.next();
  await w.run();
  assert.deepEqual(passes(w), [], 'a pass is filed over a stop');
  assert.equal(w.rows().length, 1);
});

test('a ruling taken back after the page was let go holds it', async () => {
  const w = await standing();
  assert.deepEqual(await w.run(), { ok: true });
  assert.equal(contactDue(read(w.file)), false);
  onFile(w, (t) => t.stands === true, (t) => ({ ...t, stands: false,
    turns: [...t.turns, { by: t.ruler, kind: 'ruling',
      text: 'I take it back: say what the call does.',
      at: new Date().toISOString() }] }));
  assert.equal(contactDue(read(w.file)), true);
  await heldFree(w, 'taken back');
  w.said.ruled = { settled: true, words: 'It does.' };
  w.said['contact-check'] = NOTHING;
  w.page('Call us to book your table');
  w.next();
  assert.deepEqual(await w.run(), { ok: true });
  assert.equal(w.rows().length, 0);
});

/** Dies as the `nth` confirmation of a ruling is asked, then the same
 * command: it goes on, and nothing bought before is bought again. */
for (const nth of [1, 2]) {
  test(`the run dies as yes ${nth} is asked: the same command goes on`,
    async (c) => {
      c.mock.timers.enable({ apis: ['Date'],
        now: Date.parse('2026-12-07T09:00:00Z') });
      let asked = 0;
      const w = site({ findings: [], said: {
        'contact-sign': { sign: false, why: 'a page was missed' },
        'contact-rule': { stands: true, words: 'File it as it is.' },
        'contact-have': () => {
          asked += 1;
          if (asked === nth) throw new Error('the run stopped here');
          return { confirmed: true, words: 'I have it' };
        } } });
      // the broken call ends this run: thrown, or told as not confirmed
      // where the other side still gave its word
      const first = await w.step().catch((e) => e);
      assert.notEqual(first.ok, true);
      const bought = w.calls.length;
      // a failed call waits its gap
      c.mock.timers.tick(10 * 60000);
      assert.deepEqual(await w.run(), { ok: true });
      assert.deepEqual(w.calls.slice(bought).map((c) => c.step)
        .filter((s) => s !== 'contact-have'), []);
      assert.equal(w.rows().length, 0);
    });
}

/** A finding talk a ruling stopped, held with its one row. */
async function stoppedSite(said = {}) {
  const w = site({ said: { ...said } });
  await w.toRuling();
  const { id } = w.ruled();
  onFile(w, (t) => t.id === id, (t) => ({ ...t,
    stopped: new Date().toISOString() }));
  await w.run();
  assert.equal(w.rows().length, 1);
  assert.match(w.rows()[0].why, /change the words of the page/);
  assert.match(w.rows()[0].why, /release this row so the manager rules/);
  return w;
}
const release = (w) => releaseRow(w.file, 'J-1', { matter: w.rows()[0].matter,
  words: 'Please rule on this again.', by: 'account-manager' });

test('a stopped finding: a changed page is checked afresh', async () => {
  const w = await stoppedSite();
  w.said['contact-check'] = NOTHING;
  w.next();
  await w.run();
  assert.equal(w.rows().length, 1, 'the same page frees nothing');
  w.page('Call us to book your table');
  w.next();
  assert.deepEqual(await w.run(), { ok: true });
  assert.equal(w.rows().length, 0);
  assert.equal(contactDue(read(w.file)), false);
});

test('a stopped finding: released, the manager rules: it stands', async () => {
  const w = await stoppedSite();
  w.said['contact-rule'] = { stands: false, takeBack: true,
    words: 'It may stay as it is.' };
  await release(w);
  const rules = w.count('contact-rule');
  const sent = w.count('contact-check');
  assert.deepEqual(await w.run(), { ok: true });
  assert.equal(w.count('contact-check'), sent, 'asked again');
  assert.equal(passes(w).length, 1);
  assert.equal(w.count('contact-rule'), rules + 1);
  assert.equal(w.rows().length, 0);
});

test('a stopped finding: a bare "stands" lifts nothing', async () => {
  const w = await stoppedSite();
  w.said['contact-rule'] = { stands: true, words: 'It may stay as it is.' };
  await release(w);
  assert.notEqual((await w.run()).ok, true);
  assert.deepEqual(passes(w), []);
});

test('a stopped finding: ruled against again, it is owed again', async () => {
  const w = await stoppedSite();
  w.said['contact-rule'] = { stands: false, words: 'Say what the call does.' };
  await release(w);
  w.said.ruled = { settled: true, words: 'It does.' };
  await w.run();
  assert.equal(w.rows().length, 1);
  assert.match(w.rows()[0].why, /not yet met/);
  w.said['contact-check'] = NOTHING;
  w.page('Call us to book your table');
  w.next();
  assert.deepEqual(await w.run(), { ok: true });
  assert.equal(w.rows().length, 0);
});

test('the host job once: the fault reaches the builder, one talk', async () => {
  const w = site({ findings: [DEV] });
  const got = {};
  const port = websiteOrderPort('us', { o1: w.file }, {}, false, {
    'bar-compare': { ...w.deps, loop: config(false) },
    'website-build': async (c) => {
      got.told = c.differences;
      return { ok: false, code: 'failed', told: true, message: 'stop' };
    } });
  const out = await port.run('us', 'o1', 'bar-compare');
  assert.match(got.told ?? '', /The button is hidden/, JSON.stringify(out));
  assert.equal(w.count('contact-check'), 1);
  assert.equal(w.count('contact-sign'), 1);
  assert.deepEqual(w.talks().map((t) => [t.to, t.state]),
    [['web-developer', 'open']]);
  assert.deepEqual(w.rows(), []);
});

test('after "does not stand" the specialist reads with the ruling',
  async () => {
    const words = 'RULED-WORDS: read the footer as well.';
    const w = site({ findings: [], said: {
      'contact-sign': { sign: false, why: 'a page was missed' },
      'contact-rule': { stands: false, words } } });
    await w.run();
    const from = w.calls.findIndex((c) => c.step === 'contact-rule');
    assert.ok(from >= 0, 'no ruling was asked');
    assert.ok(w.calls.slice(from).some((c) => c.step === 'contact-check'
      && c.task.includes(words)), 'the ruling never reached the reading');
  });

test('a hard finding is not lifted by a take-back: held with its row',
  async () => {
    const w = await stoppedSite({ 'contact-check': { summary: 'Read.',
      leads: [], findings: [{ ...FAULT, kind: 'fact' }] } });
    w.said['contact-rule'] = { stands: false, takeBack: true,
      words: 'It may stay.' };
    await release(w);
    const out = await w.run();
    assert.notEqual(out.ok, true);
    assert.equal(w.rows().length, 1);
    assert.deepEqual(passes(w), []);
  });

test('a refused signature: the reading gets the ruling and the audit',
  async () => {
    const words = 'RULED-X: say what the footer does.';
    const w = site({ findings: [], said: {
      'contact-sign': { sign: false, why: 'a page was missed' },
      'contact-check': { summary: 'REFUSED-AUDIT-SUMMARY', findings: [],
        leads: [] },
      'contact-rule': { stands: false, words } } });
    await w.run();
    const from = w.calls.findIndex((c) => c.step === 'contact-rule');
    const after = w.calls.slice(from);
    const read = after.find((c) => c.step === 'contact-check');
    assert.ok(read?.task.includes(words), 'no ruling');
    assert.ok(read.task.includes('REFUSED-AUDIT-SUMMARY'), 'no audit');
    assert.ok(after.some((c) => c.step === 'contact-sign'),
      'the new reading never went back to the director');
  });

const MARK = 'CHANGED-AS-RULED-7Q';
/** Settled only where the pages shown carry the mark, which stands in the
 * built page alone. */
const marked = (a) => {
  const shown = a.task.split('--- the pages ---')[1] ?? '';
  return { settled: shown.includes(MARK), words: 'I have read the pages.' };
};
for (const [name, page, passes] of [
  ['the new page', `Call us ${MARK}`, true],
  ['another page without the change', 'Ring us', false],
  ['the old page again', 'Go', false]]) {
  test(`the marked judge: ${name}`, async () => {
    const w = site({ said: { ruled: marked } });
    await w.toRuling();
    w.said['contact-check'] = NOTHING;
    w.page(page);
    for (const n of [1, 2, 3]) {
      w.next();
      await w.run();
      assert.equal(Boolean(w.ruled().acted), passes, `build ${n}`);
      assert.equal(w.rows().length, passes ? 0 : 1, `rows, build ${n}`);
    }
  });
}
