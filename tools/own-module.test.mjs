// The web developer's own module: read by code, tried in a real browser,
// reviewed, and filed only when it passes. Stubbed model, temp catalogue.
import { openRows } from './lib/held-rows.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had, ruled, liftingText } from './lib/had-testkit.mjs';
import { interactionFaults } from './lib/interaction-check.mjs';
import { bundle, catalogue, sourceFaults } from './lib/own-module.mjs';
import { checkWithModules } from './lib/own-module-step.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { entries } from './lib/interaction-index.mjs';

const GOOD = `export default function mount() {
  const b = document.querySelector('#s');
  b.addEventListener('click', () => { b.style.background = '#f7c948'; });
}`;
const PLAN = { plan: { weightKb: 900 }, needsModule: [{ what: 'a lamp' }],
  behaviours: [{ id: 'o', trigger: 'press', target: '#s',
    expect: 'change' }] };
const config = (held = false) => {
  const c = loopConfig();
  return { ...c, reviewHold: { ...c.reviewHold, held, lifts: [] } };
};
const page = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'own-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, '<!doctype html><html lang="en" dir="ltr"><head>'
    + '<title>x</title></head><body><button id="s" style="width:300px;'
    + 'height:200px;background:#123">lamp</button></body></html>');
  return { dir, file };
};
const run = (t, code, score = 95, mended = code, yes = true,
  odd = () => null) => {
  const { dir, file } = page(t);
  const asked = [];
  const ask = async (c) => { asked.push(c.model);
    const got = odd(c.task);
    if (got) return got;
    if (c.task.includes('"settled"')) {
      return { costUsd: 0, text: JSON.stringify({ settled: yes,
        words: yes ? 'Safe now.' : 'Still unsafe.' }) };
    }
    if (c.task.startsWith('Rule on')) return { costUsd: 0, text:
      ruled('not safe enough', false) };
    if (c.task.includes('you have this ruling')) {
      return { costUsd: 0, text: had('I have it.') };
    }
    return { costUsd: 0, text: JSON.stringify(c.step === 'review'
      ? { score, adjustments: score >= 90 ? [] : [{ what:
        'sharper', where: 'the lamp', rule: 'contrast' }],
      words: 'My verdict on the module.' }
      : { code: c.task.includes('which you follow') ? mended : code,
        words: 'I kept it and here is why.' }) }; };
  const deps = { ask, loop: config(), interact: interactionFaults,
    catalogueRoot: dir, jobsRoot: dir };
  return { dir, asked, go: () => checkWithModules({ jobNumber: 'INT-own',
    order: {} }, deps, PLAN, file, dir) };
};

test('a module that works is tried, reviewed and filed', async (t) => {
  const r = run(t, GOOD);
  assert.deepEqual(await r.go(), []);
  assert.deepEqual(r.asked, ['claude-sonnet-5-6', 'claude-opus-5-6']);
  assert.equal(catalogue(r.dir)[0].id, 'a-lamp');
  assert.ok(fs.existsSync(path.join(r.dir, catalogue(r.dir)[0].source)));
});

test('planted: a module that does nothing is tried twice, not filed',
  async (t) => {
    const r = run(t, 'export default function mount() {}');
    assert.match((await r.go()).join(), /a press that does nothing/);
    assert.equal(r.asked.length, 2);
    assert.deepEqual(catalogue(r.dir), []);
  });

test('under 90 three times: ruled, and the same code is never filed',
  async (t) => {
    const r = run(t, GOOD, 60);
    assert.match((await r.go()).join(), /ruled and not acted on/);
    assert.deepEqual(catalogue(r.dir), []);
    const [talk] = JSON.parse(fs.readFileSync(path.join(r.dir,
      'module-talks.json'), 'utf8'));
    assert.equal(talk.state, 'confirmed');
    assert.equal(talk.acted, undefined);
    assert.equal(talk.ruler, 'operations-manager');
    assert.deepEqual(talk.turns.filter((x) => x.kind === 'confirm')
      .map((x) => x.by).sort(), ['quality-reviewer', 'web-developer']);
  });

const OTHER = GOOD.replace('#123', '#456') === GOOD
  ? `${GOOD}\ndocument.title = 'mended';` : GOOD.replace('#123', '#456');

test('a comment alone is no new module', async (t) => {
  const r = run(t, GOOD, 60, `${GOOD}\n// mended`);
  assert.match((await r.go()).join(), /ruled and not acted on/);
  assert.deepEqual(catalogue(r.dir), []);
});

test('other code the reviewer still refuses is not filed', async (t) => {
  const r = run(t, GOOD, 60, OTHER, false);
  assert.match((await r.go()).join(), /Still unsafe/);
  assert.deepEqual(catalogue(r.dir), []);
});

test('other code the reviewer confirms is filed', async (t) => {
  const r = run(t, GOOD, 60, OTHER);
  assert.deepEqual(await r.go(), []);
  assert.equal(catalogue(r.dir)[0].id, 'a-lamp');
  const [talk] = JSON.parse(fs.readFileSync(path.join(r.dir,
    'module-talks.json'), 'utf8'));
  assert.ok(talk.acted && talk.stands === false);
});

test('planted: outside address, storage, eval and stray imports', async () => {
  const say = (x) => sourceFaults(`export default function mount() {${x}}`);
  assert.ok(say("fetch('a')").length);
  assert.ok(say("new Image().src = 'https://a.example/x'").length);
  assert.ok(say('localStorage.a = 1').length);
  assert.ok(say("eval('1')").length);
  assert.ok(sourceFaults('const a = 1;').length);
  const got = await bundle("import fs from 'node:fs';\n"
    + 'export default function mount() { fs; }');
  assert.match(got.bad.join(), /not allowed/);
});

test('planted: held review writes nothing', async (t) => {
  const { dir, file } = page(t);
  const out = await checkWithModules({ order: {} }, { loop: config(true),
    ask: () => assert.fail('no call') }, PLAN, file, dir);
  assert.match(out.join(), /held/);
});

test('the walk-in is in the index as a proven module', () => {
  assert.ok(entries().some((e) => e.id === 'module:walk-in'));
});

/** A run whose first review passes with a note; `rewrite` is the maker's
 * second module, `words` what it says of the note. */
const noted = (t, rewrite, ruling = '', silent = 0) => {
  const { dir, file } = page(t);
  const tasks = [];
  let reviews = 0;
  let writes = 0;
  const ask = async (c) => {
    tasks.push(c.task);
    const say = (x) => ({ costUsd: 0, text: JSON.stringify(x) });
    if (liftingText(c)) return liftingText(c);
    if (c.task.startsWith('Rule on')) {
      return { costUsd: 0, text: ruled(ruling || 'Keep it.') };
    }
    if (c.task.includes('you have this ruling')) {
      return { costUsd: 0, text: had('I have it.') };
    }
    if (c.task.startsWith('You wrote the module again')) {
      return say({ words: silent > 1 ? '' : 'the lamp is warmer now' });
    }
    if (c.step !== 'review') {
      return say({ code: writes++ ? rewrite : GOOD, words: writes > 1
        && !silent ? 'the lamp is warmer now' : undefined });
    }
    return say({ score: 95, adjustments: reviews++ ? [] : [{ what:
      'warmer light', where: 'the lamp', rule: 'light' }],
    words: 'My verdict on the module.' });
  };
  const deps = { ask, loop: config(), interact: interactionFaults,
    catalogueRoot: dir, jobsRoot: dir };
  const talks = () => JSON.parse(fs.readFileSync(path.join(dir,
    'module-talks.json'), 'utf8'));
  return { dir, tasks, talks, go: () => checkWithModules({ jobNumber:
    'INT-own', order: {} }, deps, PLAN, file, dir) };
};

test('H: a passing review\'s note goes to the maker, who answers it',
  async (t) => {
    const r = noted(t, GOOD);
    assert.deepEqual(await r.go(), []);
    assert.match(r.tasks[2], /warmer light/);
    const [talk] = r.talks();
    assert.equal(talk.state, 'confirmed');
    assert.ok(talk.turns.some((x) => x.kind === 'answer'
      && x.text === 'the lamp is warmer now'));
    assert.equal(talk.turns.at(-1).by, 'quality-reviewer');
    assert.equal(catalogue(r.dir).length, 1);
  });

test('H: tries spent on a note: the manager rules on the one that works',
  async (t) => {
    const r = noted(t, 'export default function mount() {}', 'ship it');
    assert.deepEqual(await r.go(), []);
    const [talk] = r.talks();
    assert.equal(talk.state, 'confirmed');
    assert.ok(talk.turns.some((x) => x.kind === 'ruling'));
    assert.match(fs.readFileSync(path.join(r.dir, 'own', 'a-lamp.js'),
      'utf8'), /f7c948/);
  });

test('a module written again is answered in words, the hand-over beside',
  async (t) => {
    const r = noted(t, GOOD, '', 1);
    assert.deepEqual(await r.go(), []);
    const turns = r.talks()[0].turns.map((x) => [x.kind, x.text]);
    const at = turns.findLastIndex(([k]) => k === 'event');
    assert.deepEqual(turns[at + 1], ['answer', 'the lamp is warmer now']);
  });

test('a developer silent twice stops the run, and nothing confirms',
  async (t) => {
    const r = noted(t, GOOD, '', 2);
    await assert.rejects(r.go(), /gave no words, asked twice/);
    assert.notEqual(r.talks()[0].state, 'confirmed');
  });

test('a developer silent twice is on the talk and tells once',
  async (t) => {
    const r = noted(t, GOOD, '', 2);
    await assert.rejects(r.go(), /gave no words/);
    // the next run finds the talk held and asks nothing before its time
    await r.go().catch(() => {});
    const rows = openRows(path.join(r.dir, 'order.json'));
    assert.equal(rows.length, 1, JSON.stringify(rows));
    assert.equal(rows[0].order, 'INT-own');
    assert.ok(r.talks()[0].turns.some((x) => x.silent));
  });

for (const [how, odd] of [['throws', () => {
  throw new Error('the line dropped'); }], ['says nothing', () => '']]) {
  test(`a reviewer that ${how}: the new module waits, written once`,
    async (t) => {
      let down = true;
      const r = run(t, GOOD, 60, OTHER, true, (task) => (down
        && task.includes('"ruling":') ? { costUsd: 0, text: odd() } : null));
      await r.go().catch(() => {});
      const talk = () => JSON.parse(fs.readFileSync(path.join(r.dir,
        'module-talks.json'), 'utf8'))[0];
      assert.equal(talk().acted, undefined);
      const tries = () => talk().turns
        .filter((x) => /^A try /.test(x.text)).length;
      assert.equal(tries(), 1, 'the silence is no second try');
      assert.deepEqual(catalogue(r.dir), []);
      down = false;
      // the clock's time has come
      const file = path.join(r.dir, 'module-talks.json');
      const talks = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const x of talks[0].turns) {
        x.at = new Date(Date.parse(x.at) - 11 * 60_000).toISOString();
      }
      fs.writeFileSync(file, JSON.stringify(talks));
      assert.deepEqual(await r.go(), []);
      assert.ok(talk().acted);
      assert.equal(tries(), 1, 'read, never written again');
    });
}
