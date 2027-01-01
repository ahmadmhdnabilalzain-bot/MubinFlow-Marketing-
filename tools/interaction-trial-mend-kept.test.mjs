// A page made on the ruling stays made: a run that dies before the
// director reads it reads it next time, and buys no other. A silent
// director costs no page, and a no sends the newest back (the trial).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { buildMaker } from './lib/website-build-maker.mjs';
import { openGate } from './lib/pre-make.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { scratch } from './lib/interaction-testkit.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const T0 = Date.parse('2027-01-01T09:00:00.000Z');
const concept = { id: 'card-x', centralIdea: 'one idea', palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
const read = () => ({ body: { landingConcepts: [concept] } });
const WORDS = 'Frames are fitted by hand in Al Ain, so each pair sits well '
  + 'on your face. Visit the workshop, try the shapes in daylight and '
  + 'leave with glasses that are adjusted while you wait, at no extra '
  + 'charge, by the person who made them for you.';
const page = (n) => '<!doctype html><html lang="en" dir="ltr"><head><title>'
  + 'Ghaf eyewear made for your face in Al Ain</title></head><body><main>'
  + `<h1>Frames made for your face</h1><p>${WORDS}</p><p>Take ${n}.</p>`
  + '</main></body></html>';
const planned = { ok: true, record: { calls: [] }, plan: {
  picked: 'i1', ideas: [{ id: 'i1', does: 'press the frame', answers:
    'the workshop opens', sources: [] }], plan: {}, tool: {}, parts: [],
  used: [], behaviours: [{ id: 'o', trigger: 'press', target: 'main' }] } };

/** Builds of one order; the director gives nothing until `heard`. */
function builds(t) {
  const { ctx, dir } = scratch(t);
  const shot = path.join(dir, 'shot.png');
  const seen = { pages: 0, looks: 0, said: () => 'no', read: [], dir };
  const copy = `${dir}-dead`;
  seen.copy = copy;
  t.after(() => fs.rmSync(copy, { recursive: true, force: true }));
  const draft = stepAsk(async () => ({ costUsd: 0,
    text: page(seen.pages += 1) }));
  const ask = async (r) => {
    const say = (text) => ({ costUsd: 0, text });
    if (r.task.startsWith('Rule on')) {
      return say(ruled('Show the hand fitting the frame.', false));
    }
    if (r.task.startsWith('Say whether you have')) {
      return say(had('I have it.'));
    }
    if (!r.task.startsWith('These are frames')) return draft(r);
    seen.looks += 1;
    const got = seen.said();
    if (got === 'killed') {
      fs.cpSync(dir, copy, { recursive: true });
      throw new Error('the run was killed');
    }
    if (got === 'mute') throw noAnswer('the director gave no answer');
    return say(JSON.stringify({ words: `Look ${seen.looks}.`,
      score: got === 'yes' ? 95 : 70, adjustments: got === 'yes' ? []
        : [{ what: 'flat', where: 'press', rule: 'idea' }] }));
  };
  const build = () => buildMaker({ live: true, ask, read, premake: openGate(),
    jobsRoot: dir, loop: config(false), clip: async () => [],
    qa: async () => [], harden: false, interaction: async () => planned,
    film: async (file) => {
      seen.read.push(/Take\s+(\d+)\./.exec(fs.readFileSync(file, 'utf8'))[1]);
      fs.writeFileSync(shot, `frame of ${seen.read.at(-1)}`);
      return [shot];
    }, interact: async () => [] })(ctx)
    .catch((e) => ({ ok: false, message: e.message }));
  const talk = () => fs.readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith(path.join('interaction-trial', 'talks.json')))
    .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .at(0);
  /** One build; one that was killed leaves the folder as it stood then. */
  const run = async (min) => {
    t.mock.timers.setTime(T0 + min * 60_000);
    const got = await build();
    if (fs.existsSync(copy)) {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.renameSync(copy, dir);
      fs.rmSync(path.join(dir, 'build.lock'), { force: true });
    }
    return got;
  };
  /** Runs until the ruling is confirmed and no page meets it yet. */
  const ruledOn = async () => {
    for (let n = 0; n < 5 && talk()?.state !== 'confirmed'; n += 1) {
      await run(n);
    }
    assert.equal(talk().state, 'confirmed');
    assert.ok(!talk().acted);
    return seen.pages;
  };
  return { run, ruledOn, seen, talk };
}

test('killed before the read: the ruled page is read, not bought again',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: T0 });
    const w = builds(t);
    const had = await w.ruledOn();
    w.seen.said = () => 'killed';
    await w.run(20);
    assert.equal(w.seen.pages, had + 1, 'one page on the ruling');
    w.seen.said = () => 'yes';
    const got = await w.run(40);
    assert.equal(w.seen.pages, had + 1, 'no page is bought again');
    assert.equal(w.seen.read.at(-1), String(had + 1), 'that page is read');
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
    assert.ok(got.records, got.message);
  });

test('silent, then no, then yes: one more page, and the talk ends',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: T0 });
    const w = builds(t);
    const had = await w.ruledOn();
    w.seen.said = () => 'mute';
    await w.run(20);
    assert.equal(w.seen.pages, had + 1);
    // the same page is read first: its no buys one more, then a yes
    const says = ['no', 'yes'];
    w.seen.said = () => says.shift() ?? 'yes';
    const got = await w.run(200);
    assert.deepEqual(w.seen.read.slice(-2), [String(had + 1),
      String(had + 2)], 'the silence cost no page');
    assert.equal(w.seen.pages, had + 2, 'the no buys one more');
    assert.equal(w.seen.read.at(-1), String(had + 2), 'the newest is read');
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
    assert.ok(got.records, got.message);
  });

test('no twice holds the talk: no page is bought that nobody reads',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: T0 });
    const w = builds(t);
    const had = await w.ruledOn();
    w.seen.said = () => 'no';
    const got = await w.run(20);
    assert.match(got.message, /our own team/);
    assert.equal(w.seen.pages, had + 2, 'two pages on the ruling');
    assert.equal(w.seen.read.at(-1), String(had + 2));
  });

test('killed at the first change after a no: the no is not lost',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: T0 });
    const w = builds(t);
    const had = await w.ruledOn();
    const { writeFileSync, renameSync } = fs;
    let armed = false;
    let dead = false;
    const die = (hit) => {
      if (!armed || !hit) return;
      armed = false;
      dead = true;
      fs.cpSync(w.seen.dir, w.seen.copy, { recursive: true });
      // a dead run's locks are stale; this process is still alive
      fs.readdirSync(w.seen.copy, { recursive: true }).map(String)
        .filter((f) => f.endsWith('.lock')).forEach((f) => fs.rmSync(
          path.join(w.seen.copy, f), { recursive: true, force: true }));
      throw new Error('the run was killed');
    };
    t.mock.method(fs, 'writeFileSync', (file, ...rest) => {
      writeFileSync(file, ...rest);
      die(String(file).includes('ruled-page'));
    });
    t.mock.method(fs, 'renameSync', (from, to) => {
      renameSync(from, to);
      die(String(to).endsWith(path.join('interaction-trial', 'talks.json')));
    });
    w.seen.said = () => {
      armed = !dead;
      w.seen.said = () => 'yes';
      return 'no';
    };
    await w.run(20);
    await w.run(200);
    await w.run(400);
    assert.ok(dead);
    assert.equal(w.seen.read.filter((n) => n === String(had + 1)).length, 1,
      'the refused page is not read again');
    assert.equal(w.seen.pages, had + 2, 'the no buys one more');
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns.slice(-5)));
  });
