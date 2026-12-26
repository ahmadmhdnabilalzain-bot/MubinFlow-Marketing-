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
import { had, ruled } from './lib/had-testkit.mjs';
import { inOrder, read, session } from './lib/make-testkit.mjs';
import { reopenHeld } from './talk-reopen.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const ORDER = 'tell it as five stories';

/** The five are never unlike enough for the distinctness judge. */
function seats(stands = false, confirms = true) {
  const base = scriptedAsk(['approved']);
  return async (a) => {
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
