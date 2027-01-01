// The film script and the ideas after a ruling that does not let them
// stand: acted on only by new work that passes its checks, made by a maker
// given the ruling's words; else held, with nothing bought after it.
import { questionDecided, workDecided } from './lib/ruling-model.mjs';
import { jobTalks, ruled } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { scriptHolds, settleScript } from './lib/social-film-talk.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { fileTalks } from './lib/talk-seat.mjs';
import { onNewWork } from './lib/talk-ruling.mjs';
import { LATER, settle, talkProblems } from './lib/talks.mjs';

const json = (v) => ({ text: JSON.stringify(v) });
const RULING = 'RULED: name the hour.';
const verdict = (q) => {
  if (q.task.includes('"stands"') || q.system.includes('"stands"')) {
    return json({ stands: false, words: RULING });
  }
  return json({ confirmed: true, words: 'I have it.' });
};

const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door', text: '', screen: '',
  ...more });
const script = (caption) => ({ caption, motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false, seconds: 4,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] });
const said = (say) => [{ say, source: 'test' }];
const brief = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah', source: 'test' },
    today: said('Bread is fetched at dawn'),
    cost: said('A cafe opens late'), difference: said('At the door by 6') },
  mustNotSay: ['Any price'], facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };

// the buyer's reading of a script, in its fixed shape
const READ = { myBusiness: true, clearInThree: true, coverShows: true,
  offerClear: true, wantsMore: true, stronger: true, memorable: true,
  drama: false, standIns: [], repeats: [], silly: [], offered: 'bread',
  differs: 'it is at the door' };

// by default the buyer takes only the script made on the ruling
const onRuled = (task) => (task.includes('Loaves at 6.') ? READ
  : { ...READ, offerClear: false });

// what the one who asked says of the new work
const YES = { settled: true, words: 'That is what I asked for.' };
const NO = { settled: false, words: 'The hour is still not there.' };
const asksCheck = (q) => q.task.includes('Confirm or not');

const film = (rewrite, buyer = onRuled, check = YES) => {
  const w = { got: { talks: jobTalks(), script: script('Bread by 6.'), base: '',
    reading: { myBusiness: false } }, tasks: [] };
  const write = async (task) => { w.tasks.push(task);
    const got = rewrite(task);
    return typeof got === 'string' ? got : JSON.stringify(got); };
  w.checks = [];
  w.asks = [];
  w.run = () => settleScript({ got: w.got, brief, write, save: () => {},
    ask: async (q) => {
      w.asks.push(q.task);
      if (q.task.includes('<post>')) return json(buyer(q.task));
      // asked to read the rewrite in the director's place: yes
      if (w.yes && /in their place/.test(questionDecided() ?? '')) {
        w.read = JSON.stringify(workDecided());
        return json(JSON.parse(ruled('It does.')));
      }
      if (!asksCheck(q)) return verdict(q);
      // the director's reading of the script the buyer faults, not a check
      if (!q.task.includes('Loaves at 6.')) return json(YES);
      w.checks.push(q.task);
      return json(check);
    } });
  w.said = () => w.got.talks[0].turns
    .filter((t) => t.by === 'creative-director').at(-1)?.text;
  w.ruled = () => w.tasks.filter((t) => t.includes(RULING)).length;
  return w;
};

test('film: a refused rewrite holds, is tried once more, then no more',
  async () => {
    const w = film(() => ({ ...script('x'), shots: [] }));
    for (let n = 0; n < 2; n += 1) {
      await assert.rejects(w.run(), /film-script ruling/);
    }
    for (let n = 0; n < 2; n += 1) await w.run();
    assert.equal(w.ruled(), 2);
    assert.equal(scriptHolds(w.got).length, 1);
  });

test('film: a new script on the ruling lets it go on', async () => {
  const w = film((task) => script(task.includes(RULING)
    ? 'Loaves at 6.' : 'Bread by 6.'));
  await w.run();
  assert.equal(w.ruled(), 1);
  assert.equal(w.got.script.caption, 'Loaves at 6.');
  assert.deepEqual(scriptHolds(w.got), []);
});

const P = { buyer: { say: 'The owner of a UAE florist', source: 'test' },
  today: [{ say: 'Orders sit in a phone', source: 'test' }],
  cost: [{ say: 'A wedding date is missed', source: 'test' }],
  difference: [{ say: 'One book for orders', source: 'test' }] };
const ideas = (tag) => ({ ideas: [1, 2, 3, 4].map((n) => ({
  line: `${tag} line ${n}`, scene: `Scene ${n}`, contrast: 'two books',
  difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' } })) });

/** `onRuling`: what the writer gives once it is handed the ruling. */
const choice = (onRuling, onNew = 1, check = YES) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'idea-ruled-'));
  const w = { tasks: [], picks: 0, checks: 0 };
  const talks = () => fileTalks(path.join(dir, 'talks.json'));
  const ask = async (q) => {
    if (asksCheck(q)) {
      w.checks += 1;
      return json(check);
    }
    if (q.task.includes('<ideas>')) {
      w.picks += 1;
      return json(q.task.includes('ruled line')
        ? { pick: onNew, why: 'it names the hour' }
        : { pick: 0, why: 'none is true' });
    }
    if (q.task.includes('<brief>')) {
      w.tasks.push(q.task);
      return json(q.task.includes(RULING) ? onRuling
        : ideas(`set ${w.tasks.length}`));
    }
    return verdict(q);
  };
  w.run = () => ideaChooser(ask)({ brief: { positioning: P }, piece: 'p1',
    door: (_s, _r, fn) => fn(), ...talks() });
  w.ruled = () => w.tasks.filter((t) => t.includes(RULING)).length;
  w.talks = () => talks().talks;
  return w;
};

test('ideas: nothing new on the ruling: no line is handed on', async () => {
  const w = choice({ ideas: [] });
  await assert.rejects(w.run(), /ruling/);
  const once = w.ruled();
  await assert.rejects(w.run(), /ruling/);
  const twice = w.ruled();
  await assert.rejects(w.run(), /ruling/);
  assert.ok(once > 0 && twice > once);
  assert.equal(w.ruled(), twice);
});

test('ideas: new ideas on the ruling are chosen from', async () => {
  const w = choice(ideas('ruled'));
  assert.match(await w.run(), /ruled line 1/);
});

// the same work in another order, or less of it, is not new work
const turned = (o) => Object.fromEntries(Object.entries(o).reverse());

test('film: the same script with its keys turned is not new work',
  async () => {
    const w = film(() => turned(script('Bread by 6.')));
    for (let n = 0; n < 4; n += 1) await w.run();
    assert.equal(w.ruled(), 2);
    assert.equal(scriptHolds(w.got).length, 1);
  });

test('film: an unreadable rewrite counts as a try, and says why',
  async () => {
    const w = film((task) => (task.includes(RULING)
      ? 'I will not.' : script('Bread by 6.')));
    await assert.rejects(w.run());
    await assert.rejects(w.run());
    await w.run();
    await w.run();
    assert.equal(w.ruled(), 2);
    assert.equal(scriptHolds(w.got).length, 1);
  });

test('a maker not ready is asked again, however often', async () => {
  const w = { page: 'first', calls: 0, talks: jobTalks() };
  const run = () => settle(w.talks, { id: 'copy-review:1',
    channel: 'copy-review', opener: 'creative-director',
    answerer: 'copywriter', about: 'the heading', answer: 'the page',
    spent: true, rule: async () => ({ stands: false, words: RULING }),
    have: async () => ({ confirmed: true, words: 'I have it.' }),
    material: () => w.page,
    act: onNewWork(() => w.page, async () => {
      w.calls += 1;
      if (w.calls < 3) return LATER;
      w.page = 'second';
    }) });
  for (let n = 0; n < 3; n += 1) await run();
  assert.equal(w.calls, 3);
  assert.deepEqual(talkProblems(w.talks), []);
});

for (const [name, again] of [
  ['the same ideas turned about', (s) => ({ ideas: [...s.ideas].reverse() })],
  ['three of the same four', (s) => ({ ideas: s.ideas.slice(1) })]]) {
  test(`ideas: ${name} are not new work`, async () => {
    const w = choice(again(ideas('set 1')));
    for (let n = 0; n < 3; n += 1) await assert.rejects(w.run(), /ruling/);
  });
}

test('ideas: new ones the buyer takes none of: held, not acted',
  async () => {
    const w = choice(ideas('ruled'), 0);
    await assert.rejects(w.run(), /ruling/);
    const [talk] = w.talks();
    assert.equal(talk.acted, undefined);
    assert.equal(talkProblems([talk]).length, 1);
    assert.match(talkProblems([talk])[0], /it names the hour/);
    // a no is final: no new round
    const bought = [w.tasks.length, w.picks];
    await assert.rejects(w.run(), /ruling/);
    assert.deepEqual([w.tasks.length, w.picks], bought);
  });

test('film: the asker checks the new script in its own words', async () => {
  const w = film((task) => script(task.includes(RULING)
    ? 'Loaves at 6.' : 'Bread by 6.'));
  await w.run();
  assert.equal(w.checks.length, 1);
  assert.match(w.checks[0], /Loaves at 6\./);
  assert.equal(w.said(), YES.words);
});

// one call of a seat a pass; the next falls due 10 minutes on, then 50
const clock = (tc) => {
  tc.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  return (min = 11) => tc.mock.timers.tick(min * 60_000);
};

// a no sends the words back, the manager is asked again after two, one more
// try follows; silence is asked thrice and holds on the first try
for (const [name, check, tries] of [['says no', NO, 3], ['is silent', {}, 1]]) {
  const rulings = (t) => t.turns.filter((x) => x.kind === 'ruling').length;
  test(`film: an asker who ${name} holds it`, async (tc) => {
    const later = clock(tc);
    const w = film((task) => script(task.includes(RULING)
      ? 'Loaves at 6.' : 'Bread by 6.'), onRuled, check);
    for (const gap of [11, 51, 11]) { await w.run(); later(gap); }
    // a silent asker is asked about the one rewrite, never a second
    assert.equal(new Set(w.checks).size, 1);
    assert.deepEqual([w.checks.length, w.ruled()], [3, tries]);
    assert.equal(rulings(w.got.talks[0]), tries === 3 ? 2 : 1);
    assert.equal(w.got.script.caption, 'Bread by 6.');
    assert.equal(scriptHolds(w.got).length, 1);
    assert.equal(w.got.talks[0].acted, undefined);
    assert.match(w.said(), /still not there|no answer/);
  });

  test(`ideas: an asker who ${name} holds it`, async (tc) => {
    const later = clock(tc);
    const w = choice(ideas('ruled'), 1, check);
    for (const gap of [11, 51, 11]) {
      await assert.rejects(w.run(), /ruling/);
      later(gap);
    }
    const bought = [w.tasks.length, w.picks, w.checks];
    await assert.rejects(w.run(), /ruling/);
    assert.deepEqual([w.tasks.length, w.picks, w.checks], bought);
    assert.deepEqual([w.checks, w.ruled()], [3, tries]);
    assert.equal(rulings(w.talks()[0]), tries === 3 ? 2 : 1);
    assert.equal(w.talks()[0].acted, undefined);
  });
}

test('film: after four silences the manager reads the one rewrite',
  async (tc) => {
    const later = clock(tc);
    const w = film((task) => script(task.includes(RULING)
      ? 'Loaves at 6.' : 'Bread by 6.'), onRuled, {});
    for (let n = 0; n < 4; n += 1) { await w.run(); later(361); }
    w.yes = true;
    await w.run();
    // the manager's yes or no stands as the asker's: no second ruling
    const { turns } = w.got.talks[0];
    const rulings = turns.filter((t) => t.kind === 'ruling');
    const read = turns.filter((t) => t.takes);
    assert.deepEqual([rulings.length, w.ruled(), read.length], [1, 1, 1]);
    assert.ok(w.got.talks[0].acted, 'the yes applies the rewrite');
    // the manager read the rewrite itself
    assert.ok(w.read.includes('Loaves at 6.'), w.read);
  });

test('ideas: the asker\'s yes is on the talk in its own words', async () => {
  const w = choice(ideas('ruled'));
  await w.run();
  assert.equal(w.checks, 1);
  assert.ok(w.talks()[0].turns.some((t) => t.kind === 'confirm'
    && t.by === 'creative-director' && t.text === YES.words));
});
