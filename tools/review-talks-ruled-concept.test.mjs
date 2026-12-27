// concept-judge: a ruling against the document sends its maker back once,
// with the ruling; the same document again is not acted and stops the step.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { good, keptOf, make, prepare, versioned }
  from './lib/concept-flow-kit.mjs';
import { scriptedAsk } from './lib/concept-testkit.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { had, ruled, liftingText } from './lib/had-testkit.mjs';
import { inOrder, read, session } from './lib/make-testkit.mjs';
import { reopenHeld } from './talk-reopen.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const ORDER = 'tell it as five stories';

/** The five are never unlike enough for the distinctness judge. */
function seats(stands = false, confirms = true) {
  const base = scriptedAsk(['approved']);
  return async (a) => {
    if (liftingText(a)) return liftingText(a);
    const words = a.task.startsWith(TALK_FORM.rule) ? ruled(ORDER, stands)
      : a.task.startsWith(TALK_FORM.have) ? (confirms ? had('I have it.')
        : '{"confirmed":false,"words":"Say it again."}')
        : a.system.startsWith('You judge whether two')
          ? '{"difference": 2, "reason": "one story twice"}' : null;
    return words ? { text: words, model: a.model, costUsd: 0, units: {} }
      : base.ask(a);
  };
}

test('the ruled maker runs once more, told the ruling', async () => {
  const keys = ['MAKE_TEST_UNCHECKED', 'NODE_TEST_CONTEXT'];
  const saved = keys.map((k) => process.env[k]);
  keys.forEach((k) => { process.env[k] ||= '1'; });
  try {
    const w = await prepare('ruled-concept');
    const one = versioned(good(w, await keptOf()));
    const given = [];
    const maker = () => session(async (r) => {
      given.push(JSON.stringify(r));
      const doc = one();
      await r.dispatch('artifact_check', doc);
      await r.dispatch('artifact_submit', doc);
      r.emit({ kind: 'message', text: 'Submitted for review.' });
    });
    const out = await make(w, {}, inOrder(...[1, 2, 3, 4, 5].map(maker)),
      seats());
    const talks = JSON.parse(fs.readFileSync(path.join(w.dir, 'docs',
      'website-concept-talks.json'), 'utf8'));
    const up = talks.find((t) => t.turns.some((x) => x.kind === 'ruling'));
    assert.equal(given.length, 5, out.out);
    assert.ok(given[4].includes(ORDER), 'the fifth run has the ruling');
    assert.ok(!given.slice(0, 4).some((g) => g.includes(ORDER)));
    // the stand-in submits the same document again: no act
    assert.equal(up.acted, undefined);
    assert.equal(out.code, 1, out.out);
    assert.match(out.out, /REFUSED make-ruled-out/);
    // refused by a ruling: the run that says so files the row
    const rows = (read(w.file).approvals ?? [])
      .filter((r) => r.kind === 'held');
    assert.deepEqual(rows.map((r) => r.matter), [up.id]);
  } finally {
    keys.forEach((k, i) => {
      if (saved[i] === undefined) delete process.env[k];
      else process.env[k] = saved[i];
    });
  }
});

/** One make whose ruling lets the document stand; `again` runs the same
 * command on the same order with the side now confirming or not. */
async function stood(name, confirms, byRow = false) {
  const keys = ['MAKE_TEST_UNCHECKED', 'NODE_TEST_CONTEXT'];
  const saved = keys.map((k) => process.env[k]);
  keys.forEach((k) => { process.env[k] ||= '1'; });
  try {
    const w = await prepare(name);
    const one = versioned(good(w, await keptOf()));
    const maker = () => session(async (r) => {
      const doc = one();
      await r.dispatch('artifact_check', doc);
      await r.dispatch('artifact_submit', doc);
      r.emit({ kind: 'message', text: 'Submitted for review.' });
    });
    let has = confirms;
    const ask = async (a) => seats(true, has)(a);
    const run = () => make(w, {},
      inOrder(...[1, 2, 3, 4, 5].map(maker)), ask);
    const out = await run();
    const docs = path.join(w.dir, 'docs');
    const shelf = path.join(docs, 'website-concept-talks.json');
    const rows = () => (read(w.file).approvals ?? [])
      .filter((r) => r.kind === 'held');
    let after;
    if (!confirms) {
      await run();
      const still = rows().length;
      const [row] = rows();
      const words = 'The seat is back: ask it now.';
      const talk = byRow ? row.matter : reopenHeld(shelf, words);
      if (byRow) {
        await releaseRow(w.file, row.order,
          { matter: row.matter, words, by: 'person' });
        assert.deepEqual(rows(), []);
      }
      has = true;
      // inside the guard: the second run needs the same test switches
      after = { row, talk, still, out: await run(), left: rows() };
    }
    return { out, after, files: fs.readdirSync(docs) };
  } finally {
    keys.forEach((k, i) => {
      if (saved[i] === undefined) delete process.env[k];
      else process.env[k] = saved[i];
    });
  }
}

test('a ruling that lets it stand still has the document reviewed',
  async () => {
    const { out, files } = await stood('ruled-stands', true);
    assert.equal(out.code, 0, out.out);
    assert.ok(files.some((f) => /review/.test(f)), files.join());
  });

test('a ruling one side never confirms holds, and says so', async () => {
  const { out, after } = await stood('ruled-unhad', false);
  assert.equal(out.code, 1, out.out);
  assert.match(out.out, /make-talk-held: .*answered, not confirmed/);
  assert.equal(after.row.matter, after.talk);
  assert.equal(after.still, 1, 'one talk, one held row');
  assert.equal(after.out.code, 0, after.out.out);
  // the order written at the end brings the removed row back nowhere
  assert.deepEqual(after.left, []);
});

test('the answer to the held row releases the talk and takes it away',
  async () => {
    const { after } = await stood('ruled-unhad-row', false, true);
    assert.equal(after.out.code, 0, after.out.out);
  });

test('released, then ruled against: the rework is made, the asker takes '
  + 'it and the row goes', async () => {
  const keys = ['MAKE_TEST_UNCHECKED', 'NODE_TEST_CONTEXT'];
  const saved = keys.map((k) => process.env[k]);
  keys.forEach((k) => { process.env[k] ||= '1'; });
  try {
    const w = await prepare('ruled-against-released');
    const one = versioned(good(w, await keptOf()));
    let has = false;
    let reworked = false;
    const maker = () => session(async (r) => {
      const doc = one();
      if (JSON.stringify(r).includes(ORDER)) {
        // a field already listed as corrected, so the gates take it, and
        // one the judge compares, so the five are rated again
        const [c] = doc.document.body.landingConcepts;
        c.heroTreatment = `${c.heroTreatment} Told as five stories.`;
        reworked = true;
      }
      await r.dispatch('artifact_check', doc);
      await r.dispatch('artifact_submit', doc);
      r.emit({ kind: 'message', text: 'Submitted for review.' });
    });
    const base = seats(false, true);
    const silent = seats(false, false);
    // two stories are told apart once the ruled version is in
    const ask = async (a) => (reworked
      && a.system.startsWith('You judge whether two')
      ? { text: '{"difference": 9, "reason": "five stories now"}',
        model: a.model, costUsd: 0, units: {} }
      : (has ? base : silent)(a));
    const run = () => make(w, {},
      inOrder(...[1, 2, 3, 4, 5, 6].map(maker)), ask);
    const rows = () => (read(w.file).approvals ?? [])
      .filter((x) => x.kind === 'held');
    const shelf = path.join(w.dir, 'docs', 'website-concept-talks.json');
    const first = await run();
    assert.equal(first.code, 1, first.out);
    assert.equal(rows().length, 1, first.out);
    assert.equal(reworked, false, 'reworked before it was confirmed');
    const talk = reopenHeld(shelf, 'The seat is back: ask it now.');
    has = true;
    const out = await run();
    assert.equal(reworked, true, out.out);
    assert.equal(out.code, 0, out.out);
    const t = JSON.parse(fs.readFileSync(shelf, 'utf8'))
      .find((x) => x.id === talk);
    assert.equal(t.state, 'confirmed');
    assert.ok(t.acted, 'the ruled rework is not on the talk');
    assert.deepEqual(rows(), []);
  } finally {
    keys.forEach((k, i) => {
      if (saved[i] === undefined) delete process.env[k];
      else process.env[k] = saved[i];
    });
  }
});

test('released, ruled against and not reworked: the refused run itself '
  + 'files the row', async () => {
  const keys = ['MAKE_TEST_UNCHECKED', 'NODE_TEST_CONTEXT'];
  const saved = keys.map((k) => process.env[k]);
  keys.forEach((k) => { process.env[k] ||= '1'; });
  try {
    const w = await prepare('ruled-against-unmade');
    const one = versioned(good(w, await keptOf()));
    let has = false;
    const maker = () => session(async (r) => {
      const doc = one();
      await r.dispatch('artifact_check', doc);
      await r.dispatch('artifact_submit', doc);
      r.emit({ kind: 'message', text: 'Submitted for review.' });
    });
    const base = seats(false, true);
    const silent = seats(false, false);
    const run = () => make(w, {}, inOrder(...[1, 2, 3, 4, 5, 6].map(maker)),
      async (a) => (has ? base : silent)(a));
    const rows = () => (read(w.file).approvals ?? [])
      .filter((x) => x.kind === 'held');
    await run();
    const [row] = rows();
    await releaseRow(w.file, row.order,
      { matter: row.matter, words: 'Ask it now.', by: 'person' });
    has = true;
    const out = await run();
    assert.match(out.out, /REFUSED make-ruled-out/);
    assert.deepEqual(rows().map((r) => r.matter), [row.matter], out.out);
  } finally {
    keys.forEach((k, i) => {
      if (saved[i] === undefined) delete process.env[k];
      else process.env[k] = saved[i];
    });
  }
});
