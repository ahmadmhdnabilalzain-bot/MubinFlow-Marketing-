// A hard finding the manager lets stand is not lifted: one row names the
// finding, the manager's words and why it stays, until the page is changed
// and passes. USD 0.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FAULT, site } from './lib/contact-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const WORDS = 'It may stay as it is.';

test('a hard finding ruled to stand keeps one row that says why',
  async () => {
    const w = site({ findings: [{ ...FAULT, kind: 'fact' }], said: {
      'contact-rule': { stands: true, words: WORDS } } });
    for (let n = 0; n < 6 && !w.talks().some((t) => t.stands === true
      && t.state === 'confirmed'); n += 1) {
      await w.run();
      w.next();
    }
    for (const n of [1, 2]) {
      await w.run();
      assert.equal(w.rows().length, 1, `run ${n}`);
      for (const part of ['Vague call', WORDS, 'hard rule']) {
        assert.ok(w.rows()[0].why.includes(part), `row lacks ${part}`);
      }
    }
    w.said['contact-check'] = { summary: 'Read.', findings: [], leads: [] };
    w.said['contact-confirm'] = { settled: true, words: 'It does.' };
    w.page('Call us');
    w.next();
    assert.deepEqual(await w.run(), { ok: true });
    assert.equal(w.rows().length, 0);
  });

const FACT = { ...FAULT, kind: 'fact' };
const OTHER = { ...FACT, problem: 'Wrong number', evidence: 'tel' };
const audit = (...findings) => ({ summary: 'Read.', findings, leads: [] });

/** A site whose hard finding has been ruled to stand. */
async function stood() {
  const w = site({ findings: [FACT], said: {
    'contact-rule': { stands: true, words: WORDS } } });
  for (let n = 0; n < 6 && !w.talks().some((t) => t.stands === true
    && t.state === 'confirmed'); n += 1) {
    await w.run();
    w.next();
  }
  await w.run();
  assert.equal(w.rows().length, 1);
  return { w, id: w.rows()[0].matter };
}

test('a fixed finding\'s row leaves though another still fails',
  async () => {
    const { w, id } = await stood();
    w.said['contact-check'] = audit(OTHER);
    w.page('Call us');
    for (let n = 0; n < 6; n += 1) {
      w.next();
      const out = await w.run();
      assert.ok(!w.rows().some((r) => r.matter === id), `build ${n}: row`);
      assert.ok(!w.rows().some((r) => r.why.includes('Vague call')));
      assert.ok(!JSON.stringify(out.held ?? out.message ?? '')
        .includes('Vague call'), `build ${n}: ${JSON.stringify(out)}`);
    }
    // the other finding has a talk of its own, from its first round
    assert.ok(w.talks().some((t) => t.id !== id
      && t.question.includes('Wrong number')));
  });

test('two findings in one talk: the row names what is left', async () => {
  const two = [FACT, OTHER];
  const w = site({ findings: two, said: {
    'contact-rule': { stands: true, words: WORDS } } });
  for (let n = 0; n < 6 && !w.talks().some((t) => t.stands === true
    && t.state === 'confirmed'); n += 1) {
    await w.run();
    w.next();
  }
  await w.run();
  assert.match(w.rows()[0].why, /Vague call.*Wrong number/);
  w.said['contact-check'] = audit(OTHER);
  for (let n = 0; n < 6; n += 1) {
    w.next();
    await w.run();
    assert.equal(w.rows().length, 1, `build ${n}`);
    assert.match(w.rows()[0].why, /Wrong number/);
    assert.ok(!w.rows()[0].why.includes('Vague call'), `build ${n}`);
  }
});

const release = (w, id) => releaseRow(w.file, 'J-1', { matter: id,
  words: 'Looked at it.', by: 'account-manager' });
const asks = (w) => w.calls.filter((c) =>
  c.task.includes('asks you to look again')).length;

test('a release asks the checker; without a withdrawal the row is filed '
  + 'again, saying so', async () => {
  const { w, id } = await stood();
  w.said['contact-confirm'] = { withdrawn: false,
    words: 'It is still vague.' };
  await release(w, id);
  await w.run();
  assert.equal(asks(w), 1);
  assert.equal(w.rows().length, 1);
  assert.equal(w.rows()[0].matter, id);
  assert.match(w.rows()[0].why, /does not withdraw it: "It is still vague/);
  await w.run();
  assert.equal(asks(w), 1, 'asked twice for one release');
});

test('a release the checker answers with a withdrawal ends the finding',
  async () => {
    const { w, id } = await stood();
    w.said['contact-confirm'] = { withdrawn: true,
      words: 'I was mistaken.' };
    await release(w, id);
    const out = await w.run();
    assert.equal(asks(w), 1);
    assert.equal(w.rows().length, 0, JSON.stringify(w.rows()));
    assert.deepEqual(out, { ok: true });
    w.next();
    w.said['contact-check'] = audit();
    assert.deepEqual(await w.run(), { ok: true });
  });

test('another hard fault quoting the same words has its own talk',
  async () => {
    const { w, id } = await stood();
    w.said['contact-check'] = audit(FACT,
      { ...FACT, problem: 'Number is wrong' });
    w.next();
    await w.run();
    assert.ok(w.talks().some((t) => t.id !== id
      && t.question.includes('Number is wrong')),
    'taken for the finding already ruled on');
  });
