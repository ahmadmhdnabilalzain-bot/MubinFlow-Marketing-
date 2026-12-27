// After "does not stand" the builder has the ruling's words and the page
// that was refused: its source whole and its pictures. Stand-in seats and
// pictures, USD 0.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import { buildMatchStep } from './lib/build-match-step.mjs';
import { onFile, shown } from './lib/words-testkit.mjs';
import { owedRuling, withRuling } from './lib/build-talk.mjs';
import { fileSha } from './lib/build-folder.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'refused-t-'));
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]);
const shots = async (page) => [{ name: 'home.png', bytes: PNG, page }];

/** Runs of the step; `off`: builder calls that find no line, after which
 * someone else writes over the build. */
async function handed(off = []) {
  const dir = tmp();
  const image = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), '<h1>build 1</h1>');
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', records: [{ artifact: 'website-build',
      buildDir: 'build', finished: 'a' },
      onFile(dir)], keptPreviews: [{ concept: 'c-1',
      image, sha256: fileSha(image) }] }));
  const seen = [];
  let n = 1;
  let calls = 0;
  let over = false;
  const maker = async (q) => {
    seen.push(q.refused && fs.readFileSync(path.join(q.refused,
      'index.html'), 'utf8'));
    if (off.includes(calls += 1)) {
      over = true;
      return { ok: false, code: 'not-connected', message: 'no line' };
    }
    put(path.join(dir, 'build', 'index.html'), `<h1>build ${n += 1}</h1>`);
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${n}` }], doc: { envelope: { version: 1 }, body: {} } };
  };
  const flow = { main: async ([, at, rec]) => {
    const o = JSON.parse(fs.readFileSync(at, 'utf8'));
    fs.writeFileSync(at, JSON.stringify({ ...o, records: [...o.records,
      JSON.parse(fs.readFileSync(rec, 'utf8'))] }));
  } };
  const ask = async (q) => ({ model: 'claude-opus-5-6', costUsd: 0,
    text: q.step !== 'talk'
      ? JSON.stringify({ verdict: 'differs', note: 'the headline' })
      : q.task.includes('"stands"') ? ruled('Lift it.', false)
        : q.task.includes('this ruling') ? had('I have it.')
          : 'Understood.' });
  for (let i = 0; i < 4; i += 1) {
    await buildMatchStep({ file, jobNumber: 'J1', flow, maker,
      deps: { jobsRoot: dir, loop: config(false), ask,
        seen: shown, capture: (_f, to) => put(to, 'shot') } });
    if (over) put(path.join(dir, 'build', 'index.html'), '<h1>other</h1>');
    over = false;
  }
  return seen;
}

test('a ruled build is handed the page the ruling refused; a plain '
  + 'repair is not', async () => {
  assert.deepEqual(await handed(),
    [undefined, undefined, '<h1>build 3</h1>']);
});

test('the refused build is kept at the ruling: a later try is handed '
  + 'that one, not what the folder now holds', async () => {
  const seen = await handed([3]);
  assert.deepEqual(seen.slice(2), ['<h1>build 3</h1>', '<h1>build 3</h1>']);
});



test('the builder\'s paid call carries the refused source and pictures',
  async () => {
    const dir = tmp();
    const refused = tmp();
    put(path.join(refused, 'index.html'), '<h1>REFUSED PAGE</h1>');
    const calls = [];
    const inner = stepAsk(async () => ({ text: '<html><h1>a</h1>',
      costUsd: 0 }));
    const concept = { id: 'c1', centralIdea: 'one idea',
      palette: ['112233'], layout: ['hero'], heroTreatment: 'glass',
      lookAndFeel: 'calm' };
    const order = { records: [{ artifact: 'website-concept',
      files: ['c.json'] }], picks: [{ concept: 'c1' }], spend: null };
    await buildMaker({ live: true, premake: openGate(), jobsRoot: dir,
      loop: config(false), clip: async () => [], qa: async () => [],
      refusedShots: shots,
      read: () => ({ body: { landingConcepts: [concept] } }),
      ask: async (c) => { calls.push(c); return inner(c); } })({ order,
      jobNumber: 'J', file: path.join(dir, 'order.json'),
      differences: 'Lift it.', refused });
    const draft = calls.find((c) => c.step === 'draft');
    assert.match(draft.task, /REFUSED PAGE/);
    assert.match(draft.task, /Lift it\./);
    assert.ok(draft.files.some((f) => f.name.startsWith('refused-')));
  });

test('every ruling that still stands reaches the builder\'s seat whole',
  async () => {
    const dir = tmp();
    const long = `${'Keep the headline large. '.repeat(100)}LAST-SENTENCE.`;
    const talk = (id, texts, stands, extra = {}) => ({ id, stands, ...extra,
      channel: 'build-compare', to: 'web-developer', state: 'confirmed',
      turns: texts.map((text) => ({ kind: 'ruling', text })) });
    const order = { records: [{ artifact: 'website-concept',
      files: ['c.json'] }], picks: [{ concept: 'c1' }], spend: null,
    talks: [talk('build-match/web-developer/1|build|a',
      [long, 'ANSWER-ON-COLOUR.'], false, { acted: true }),
    talk('build-match/web-developer/2|build|b', ['TAKEN-BACK.'], true),
    talk('build-match/web-developer/3|build|c', ['LATEST-RULING.'], false)] };
    const calls = [];
    const inner = stepAsk(async () => ({ text: '<html><h1>a</h1>',
      costUsd: 0 }));
    const concept = { id: 'c1', centralIdea: 'one idea',
      palette: ['112233'], layout: ['hero'], heroTreatment: 'glass',
      lookAndFeel: 'calm' };
    await buildMaker({ live: true, premake: openGate(), jobsRoot: dir,
      loop: config(false), clip: async () => [], qa: async () => [],
      read: () => ({ body: { landingConcepts: [concept] } }),
      ask: async (c) => { calls.push(c); return inner(c); } })({ order,
      jobNumber: 'J', file: path.join(dir, 'order.json'),
      differences: withRuling('the headline',
        owedRuling(order, 'build-match')) });
    const { task } = calls.find((c) => c.step === 'draft');
    for (const said of [long, 'ANSWER-ON-COLOUR.', 'LATEST-RULING.']) {
      assert.ok(task.includes(said), said.slice(-20));
    }
    assert.doesNotMatch(task, /TAKEN-BACK/);
  });

test('with no picture port the builder is given a real picture of the '
  + 'refused page', async () => {
  const dir = tmp();
  const refused = tmp();
  put(path.join(refused, 'index.html'), '<h1>REFUSED PAGE</h1>');
  const calls = [];
  const inner = stepAsk(async () => ({ text: '<html><h1>a</h1>',
    costUsd: 0 }));
  const concept = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
  const order = { records: [{ artifact: 'website-concept',
    files: ['c.json'] }], picks: [{ concept: 'c1' }], spend: null };
  await buildMaker({ live: true, premake: openGate(), jobsRoot: dir,
    loop: config(false), clip: async () => [], qa: async () => [],
    read: () => ({ body: { landingConcepts: [concept] } }),
    ask: async (c) => { calls.push(c); return inner(c); } })({ order,
    jobNumber: 'J', file: path.join(dir, 'order.json'),
    differences: 'Lift it.', refused });
  const draft = calls.find((c) => c.step === 'draft');
  const seen = draft.files.filter((f) => f.name.startsWith('refused-'));
  assert.ok(seen.length >= 2, draft.files.map((f) => f.name).join());
  for (const f of seen) {
    assert.deepEqual([...f.bytes.subarray(0, 4)], [137, 80, 78, 71]);
  }
});
