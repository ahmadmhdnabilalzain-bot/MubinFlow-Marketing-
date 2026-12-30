// The build maker itself (not only the helper) holds to the interaction
// plan: a refused plan stops it before any call, the plan and the live
// guides reach the builder, and a page failing the live check is not
// kept. Stubbed model: nothing is spent.
import { had, ruled } from './lib/had-testkit.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildMaker } from './lib/website-build-maker.mjs';
import { openGate } from './lib/pre-make.mjs';
import { openingForDesign } from './lib/interaction-build.mjs';
import { makersFor } from './lib/website-makers.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { scratch } from './lib/interaction-testkit.mjs';

const concept = { id: 'card-x', centralIdea: 'one idea', palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
const read = () => ({ body: { landingConcepts: [concept] } });
const WORDS = 'Frames are fitted by hand in Al Ain, so each pair sits well '
  + 'on your face. Visit the workshop, try the shapes in daylight and '
  + 'leave with glasses that are adjusted while you wait, at no extra '
  + 'charge, by the person who made them for you.';
const GOOD = '<!doctype html><html lang="en" dir="ltr"><head><title>Ghaf '
  + 'eyewear made for your face in Al Ain</title></head><body><main>'
  + `<h1>Frames made for your face</h1><p>${WORDS}</p></main></body></html>`;
const planned = { ok: true, record: { calls: [] }, plan: {
  picked: 'i1', ideas: [{ id: 'i1', does: 'press the frame', answers:
    'the workshop opens', sources: [] }], plan: {}, tool: {}, parts: [],
  used: [], behaviours: [] } };
const run = (t, extra) => {
  const { ctx } = scratch(t);
  const tasks = [];
  const ask = stepAsk(async (r) => {
    tasks.push(r.task); return { text: GOOD, costUsd: 0 };
  });
  const make = buildMaker({ live: true, ask, read, premake: openGate(),
    jobsRoot: ctx.file.replace(/order\.json$/, ''), loop: config(false),
    clip: async () => [], qa: async () => [], ...extra });
  return { make: () => make(ctx), tasks };
};

test('planted: a refused plan stops the build before any call', async (t) => {
  const refusal = { ok: false, code: 'refused', message: 'no plan' };
  const { make, tasks } = run(t, { interaction: async () => refusal });
  assert.deepEqual(await make(), refusal);
  assert.equal(tasks.length, 0);
});

test('planted: the plan reaches the builder and a failed live check is '
  + 'not kept', async (t) => {
  let tried = 0;
  const { make, tasks } = run(t, { interaction: async () => planned,
    interact: async () => (tried += 1,
      ['interaction: a press that does nothing']) });
  const got = await make();
  assert.match(tasks[0], /directed interaction plan/);
  assert.ok(tried >= 1, `check not run: ${got.message}`);
  assert.equal(got.ok, false);
  assert.match(got.message, /a press that does nothing/);
});

test('the design carries the plan and a refused plan stops it',
  async (t) => {
    const { ctx } = scratch(t);
    const got = await openingForDesign(ctx, { live: true,
      interaction: async () => planned });
    assert.match(got.note, /press the frame/);
    const refusal = { ok: false, code: 'refused', message: 'no plan' };
    const made = await makersFor({ live: true, read, premake: openGate(),
      ask: () => assert.fail('no call'), interaction: async () => refusal })[
      'website-design']({ ...ctx, order: { ...ctx.order } });
    assert.deepEqual(made, refusal);
  });

test('R8: the writer answers the opening and the director confirms before '
  + 'the design is prompted', async (t) => {
  const { ctx, dir } = scratch(t);
  const wordmark = path.join(dir, 'wm.png');
  fs.writeFileSync(wordmark, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]));
  const tasks = [];
  const ask = stepAsk(async (r) => {
    tasks.push(r.task);
    const text = r.task.includes('The writer says')
      ? '{"settled":true,"words":"yes"}' : 'I light the pressed frame.';
    return { text, costUsd: 0, model: 'claude-sonnet-5-6' };
  });
  await makersFor({ live: true, read, premake: openGate(), ask, wordmark,
    loop: config(false), jobsRoot: dir, interaction: async () => planned,
    momentsFor: async () => ({ note: '', costUsd: 0 }),
    image: async () => ({ png: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
      costUsd: 0 }) })['website-design']({ ...ctx }).catch(() => {});
  const [talk] = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
    'opening-talks.json'), 'utf8'));
  assert.equal(talk.state, 'confirmed');
  assert.equal(talk.asker, 'creative-director');
  assert.ok(tasks.some((x) => /confirmed \(data[\s\S]*I light the pressed/
    .test(x)), 'the confirmed words are not in the prompt task');
});

const press = { ...planned, plan: { ...planned.plan, behaviours: [{ id: 'o',
  trigger: 'press', target: 'main' }] } };
/** A build whose director scores `score`; `code(n)`: what the browser
 * check finds on the n-th page. */
const trialRun = (t, score, code) => {
  let pages = 0;
  const { ctx, dir } = scratch(t);
  const shot = path.join(dir, 'shot.png');
  fs.writeFileSync(shot, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const draft = stepAsk(async () => ({ text: GOOD, costUsd: 0 }));
  const ask = async (r) => {
    const say = (text) => ({ text, costUsd: 0 });
    if (r.task.startsWith('These are frames')) {
      return say(JSON.stringify({ words: 'My verdict.', score,
        adjustments: [{ what: 'flat',
        where: 'press', rule: 'idea' }] }));
    }
    if (r.task.startsWith('Rule on')) {
      return say(ruled('our team takes it', false));
    }
    if (r.task.startsWith('Say whether you have')) {
      return say(had('I have it.'));
    }
    return draft(r);
  };
  const make = buildMaker({ live: true, ask, read, premake: openGate(),
    jobsRoot: dir, loop: config(false), clip: async () => [],
    qa: async () => [], harden: false, interaction: async () => press,
    film: async () => [shot], interact: async () => code(pages += 1) });
  const talks = () => fs.readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith(path.join('interaction-trial', 'talks.json')))
    .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  return { make: () => make(ctx), talks };
};

test('R5: the pages run out with the trial talk open: the manager rules',
  async (t) => {
    const r = trialRun(t, 70, (n) => (n === 1 ? []
      : ['interaction: a press that does nothing']));
    const got = await r.make();
    assert.equal(got.ok, false);
    const [talk] = r.talks();
    assert.equal(talk.state, 'confirmed');
    assert.equal(talk.turns.filter((x) => x.kind === 'ruling').length, 1);
  });

test('R5: the build record keeps the trial talk', async (t) => {
  const r = trialRun(t, 95, () => []);
  const got = await r.make();
  assert.ok(got.records, got.message);
  const [talk] = got.records[0].talks;
  assert.equal(talk?.channel, 'interaction-trial');
  assert.equal(talk.state, 'confirmed');
});

test('pages spent on a ruling: not kept, a held row; a later build hands '
  + 'the maker the whole ruling and its director closes it', async (t) => {
  const RULING = `Show the hand fitting the frame. ${'Keep the sign. '
    .repeat(9)}Then the price in dirhams.`;
  const { ctx, dir } = scratch(t);
  const shot = path.join(dir, 'shot.png');
  fs.writeFileSync(shot, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const asked = [];
  let score = 70;
  const draft = stepAsk(async (r) => {
    asked.push(r.task);
    return { costUsd: 0, text: r.task.includes(RULING)
      ? GOOD.replace('</main>', '<p>Fitted.</p></main>') : GOOD };
  });
  const ask = async (r) => {
    const say = (text) => ({ text, costUsd: 0 });
    if (r.task.startsWith('These are frames')) {
      return say(JSON.stringify({ words: 'My verdict.', score,
        adjustments: [{ what: 'flat',
        where: 'press', rule: 'idea' }] }));
    }
    if (r.task.startsWith('Rule on')) return say(ruled(RULING, false));
    if (r.task.startsWith('Say whether you have')) {
      return say(had('I have it.'));
    }
    return draft(r);
  };
  const build = () => buildMaker({ live: true, ask, read, loop: config(false),
    premake: openGate(), jobsRoot: dir, clip: async () => [],
    qa: async () => [], harden: false, interaction: async () => press,
    film: async () => [shot], interact: async () => [] })(ctx);
  const talk = () => fs.readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith(path.join('interaction-trial', 'talks.json')))
    .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))[0];
  assert.equal((await build()).ok, false);
  assert.ok(!talk().acted);
  assert.deepEqual(ctx.order.approvals.map((a) => [a.kind, a.to, a.seat]),
    [['held', 'account-manager', 'web-developer']]);
  asked.length = 0;
  score = 95;
  const again = await build();
  const first = asked.find((x) => x.includes('Build the page'));
  assert.ok(first.includes(RULING), 'the next run\'s first page ask');
  assert.ok(talk().acted);
  assert.ok(again.records, again.message);
});

test('the director says no to the ruled page: the step refuses and buys '
  + 'no further page', async (t) => {
  const { ctx, dir } = scratch(t);
  const shot = path.join(dir, 'shot.png');
  fs.writeFileSync(shot, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  let pages = 0;
  const draft = stepAsk(async () => ({ costUsd: 0,
    text: GOOD.replace('</main>', `<p>Take ${pages}.</p></main>`) }));
  const ask = async (r) => {
    const say = (text) => ({ text, costUsd: 0 });
    if (r.task.startsWith('These are frames')) {
      return say(JSON.stringify({ words: 'My verdict.', score: 70,
        adjustments: [{ what: 'flat',
        where: 'press', rule: 'idea' }] }));
    }
    if (r.task.startsWith('Rule on')) {
      return say(ruled('Show the hand.', false));
    }
    if (r.task.startsWith('Say whether you have')) {
      return say(had('I have it.'));
    }
    if (r.task.includes('Build the page')) pages += 1;
    return draft(r);
  };
  const build = () => buildMaker({ live: true, ask, read, loop: config(false),
    premake: openGate(), jobsRoot: dir, clip: async () => [],
    qa: async () => [], harden: false, interaction: async () => press,
    film: async () => [shot], interact: async () => [] })(ctx);
  await build();
  await build();
  const bought = pages;
  assert.ok(bought > 0);
  const held = await build();
  assert.equal(held.ok, false);
  assert.match(held.message, /goes to our own team/);
  assert.equal(pages, bought);
});

test('planted: after the ruling only a comment changes: the words go to '
  + 'the maker again, then one held row', async (t) => {
  const { ctx, dir } = scratch(t);
  const shot = path.join(dir, 'shot.png');
  fs.writeFileSync(shot, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const asked = [];
  let n = 0;
  const draft = stepAsk(async (r) => {
    asked.push(r.task);
    return { costUsd: 0,
      text: GOOD.replace('</main>', `<!-- ${n += 1} --></main>`) };
  });
  const ask = async (r) => {
    const say = (text) => ({ text, costUsd: 0 });
    if (r.task.startsWith('These are frames')) {
      return say(JSON.stringify({ words: 'My verdict.', score: 70,
        adjustments: [{ what: 'flat',
        where: 'press', rule: 'idea' }] }));
    }
    if (r.task.startsWith('Rule on')) {
      return say(ruled('Show the hand.', false));
    }
    if (r.task.startsWith('Say whether you have')) {
      return say(had('I have it.'));
    }
    return draft(r);
  };
  const build = () => buildMaker({ live: true, ask, read, loop: config(false),
    premake: openGate(), jobsRoot: dir, clip: async () => [],
    qa: async () => [], harden: false, interaction: async () => press,
    film: async () => [shot], interact: async () => [] })(ctx);
  const rows = () => (ctx.order.approvals ?? []).map((a) => [a.kind, a.to]);
  await build();
  assert.deepEqual(rows(), [['held', 'account-manager']]);
  ctx.order.approvals = [];
  asked.length = 0;
  await build();
  const told = asked.filter((x) => x.includes('Show the hand.'));
  assert.equal(told.length, asked.length, 'every page ask has the ruling');
  assert.ok(told.length > 0);
  assert.deepEqual(rows(), [['held', 'account-manager']]);
});
