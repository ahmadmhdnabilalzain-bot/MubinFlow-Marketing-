// The open talk at the one seat door (w-talks-l): a seat may answer with
// a question, the door asks, carries the answer back and the seat goes
// on. The real `claudeAsk`, gateway and door run; only the Claude
// command is a stand-in, so nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { askedIn, MANY_TALKS } from './lib/open-talk.mjs';
import { folderTalkProblems, orderTalkProblems }
  from './lib/talk-gate.mjs';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { had } from './lib/had-testkit.mjs';

const ask = (to, question = 'What should I know?') =>
  JSON.stringify({ ask: { to, question } });
const asked = (c) => c.task.includes('has answered');

test('a seat that asks nothing: one call, one usage line, as before',
  async () => {
    const w = openTalkWorld();
    const r = await w.run(() => 'Built for Ajman.');
    assert.equal(r.text, 'Built for Ajman.');
    assert.equal(r.costUsd, 0.01);
    assert.equal(w.seen.length, 1);
    assert.equal(w.seen[0].task.includes('## Your talks'), false);
    const done = w.usage().filter((l) => l.outcome === 'ok');
    assert.equal(done.length, 1);
    assert.equal(fs.existsSync(path.join(w.dir, 'talks')), false);
  });

test('the colleague is asked as itself, the seat confirms, cost is whole',
  async () => {
    const w = openTalkWorld();
    const r = await w.run((c) => {
      if (c.agent === 'web-developer') return 'Forty characters.';
      if (asked(c)) return 'SETTLED: under forty.\nBuilt for Ajman.';
      return ask('web-developer');
    });
    assert.equal(r.text, 'Built for Ajman.');
    assert.equal(Math.round(r.costUsd * 100), 3);
    const [, dev] = w.seen;
    assert.match(dev.system, /You are the .*\(web-developer\)/);
    assert.match(dev.system, /## Your knowledge packs/);
    const lines = w.usage().filter((l) => l.outcome === 'ok');
    assert.deepEqual(lines.map((l) => [l.role, l.step]), [
      ['copywriter', 'web-copy'], ['web-developer', 'web-copy-talk'],
      ['copywriter', 'web-copy']]);
    assert.equal(w.talks()[0].state, 'confirmed');
    assert.deepEqual(folderTalkProblems(w.dir), []);
  });

test('it may ask again, ask others, and the one asked may ask too',
  async () => {
    const w = openTalkWorld();
    const r = await w.run((c) => {
      if (c.agent === 'creative-director') return 'Warm and plain.';
      if (c.agent === 'web-developer') {
        if (asked(c)) return 'SETTLED: plain.\nForty characters.';
        return c.task.includes('(confirmed)') ? 'Forty characters.'
          : ask('creative-director');
      }
      if (c.agent === 'gulf-reader') return 'Say Ajman.';
      if (c.task.includes('with gulf-reader (answered)')) {
        return 'SETTLED: Ajman.\nBuilt for Ajman.';
      }
      if (asked(c)) return `SETTLED: forty.\n${ask('gulf-reader')}`;
      return ask('web-developer');
    });
    assert.equal(r.text, 'Built for Ajman.');
    assert.deepEqual(w.talks().map((t) => [t.to, t.state]),
      [['web-developer', 'confirmed'], ['gulf-reader', 'confirmed']]);
    assert.deepEqual(folderTalkProblems(w.dir), []);
  });

test('no code confirms: work with no SETTLED line leaves the talk open',
  async () => {
    const w = openTalkWorld();
    await assert.rejects(w.run((c) => {
      if (c.agent === 'web-developer') return 'Forty.';
      return asked(c) ? 'Built for Ajman.' : ask('web-developer');
    }), /did not say SETTLED/);
    assert.equal(w.talks()[0].state, 'answered');
    assert.match(folderTalkProblems(w.dir)[0], /not confirmed/);
  });

test('a lost run is taken up before the seat does anything else',
  async () => {
    const w = openTalkWorld();
    await assert.rejects(w.run((c) => {
      if (c.agent === 'web-developer') throw new Error('lost run');
      return ask('web-developer');
    }), /lost run/);
    assert.equal(w.talks()[0].state, 'open');
    const before = w.seen.length;
    const r = await w.run((c) => {
      if (c.agent === 'web-developer') return 'Forty.';
      return 'SETTLED: forty.\nBuilt for Ajman.';
    });
    assert.equal(r.text, 'Built for Ajman.');
    assert.equal(w.seen[before].agent, 'web-developer');
    assert.equal(w.talks().length, 1);
  });

test('oneself, a person or an unknown agent is not asked', async () => {
  for (const to of ['copywriter', 'owner', 'nobody']) {
    const w = openTalkWorld();
    const r = await w.run((c) => (c.task.includes('was not put')
      ? 'Built.' : ask(to)));
    assert.equal(r.text, 'Built.');
    assert.equal(w.seen.length, 2);
    await assert.rejects(openTalkWorld().run(() => ask(to)), /copywriter:/);
  }
});

// a small seeded generator, so a failing walk can be run again
const seeded = (s) => {
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // the first values of a small seed are all near zero
  next(); next(); next();
  return next;
};
const RING = ['copywriter', 'web-developer', 'creative-director',
  'gulf-reader'];

test('random rings of questions always end with every talk confirmed',
  async () => {
    let talks = 0;
    let deep = 0;
    for (let seed = 1; seed <= 12; seed += 1) {
      const random = seeded(seed * 977);
      const w = openTalkWorld();
      let left = 6;
      const say = (c) => {
        if (c.task.includes('was ruled on')) return had('I have it.');
        if (asked(c)) return random() < 0.7 || left-- <= 0
          ? 'SETTLED: taken.\nDone.'
          : ask(/with ([a-z-]+) \(answered\)/.exec(c.task)[1]);
        const may = c.system.includes('Ask whoever knows');
        if (!may || left <= 0 || random() < 0.3) return 'An answer.';
        left -= 1;
        const next = RING[(RING.indexOf(c.agent) + 1) % RING.length];
        return ask(next);
      };
      await w.run(say);
      assert.deepEqual(folderTalkProblems(w.dir), [], `seed ${seed}`);
      const at = path.join(w.dir, 'talks');
      const files = fs.existsSync(at) ? fs.readdirSync(at) : [];
      talks += files.length;
      deep += files.filter((f) => f.includes('-talk-talk')).length;
    }
    // the walks did ring: asked seats asked others, more than once deep
    assert.ok(talks >= 8, `${talks} talk files`);
    assert.ok(deep > 0, 'no ring went two deep');
  });

test('an agent already waiting is told no more than to answer',
  async () => {
    const w = openTalkWorld();
    await w.run((c) => {
      if (asked(c)) return 'SETTLED: taken.\nDone.';
      if (c.agent === 'web-developer') {
        return c.task.includes('## Your talks') ? 'Back.'
          : ask('copywriter');
      }
      return c.system.includes('Ask whoever knows')
        ? ask('web-developer') : 'Yes.';
    });
    const waiting = w.seen.find((c) => c.agent === 'copywriter'
      && c.system.includes('(copywriter) of a UAE'));
    assert.equal(waiting.system.includes('Ask whoever knows'), false);
  });

test('an open talk holds the order delivery', async () => {
  const w = openTalkWorld();
  await assert.rejects(w.run((c) => {
    if (c.agent === 'web-developer') return 'Forty.';
    if (asked(c)) throw new Error('lost run');
    return ask('web-developer');
  }));
  fs.mkdirSync(path.join(w.dir, 'order-file'), { recursive: true });
  fs.writeFileSync(path.join(w.dir, 'order-file', 'order-id.json'),
    '{"orderId":"o-talk"}');
  const order = { orderId: 'o-talk' };
  assert.match(orderTalkProblems(order, w.root)[0], /not confirmed/);
  assert.deepEqual(orderTalkProblems({ orderId: 'o-other' }, w.root), []);
});

test('many talks in one call are shown with their cost, none is cut',
  async (t) => {
    const warned = t.mock.method(console, 'warn', () => {});
    const w = openTalkWorld();
    let n = 0;
    const r = await w.run((c) => {
      if (c.agent !== 'copywriter') return 'Yes.';
      if (!asked(c)) return ask('gulf-reader', 'Question 1?');
      n += 1;
      return n > MANY_TALKS ? 'SETTLED: yes.\nDone.'
        : `SETTLED: yes.\n${ask('gulf-reader', `Question ${n + 1}?`)}`;
    });
    assert.equal(r.text, 'Done.');
    assert.equal(w.talks().length, MANY_TALKS + 1);
    const said = warned.mock.calls.map((c) => c.arguments[0])
      .filter((x) => x.startsWith('MANY TALKS'));
    assert.equal(said.length, 1);
    assert.match(said[0], /gulf-reader.*USD \d/);
  });

test('only a whole answer that is an ask is a question', () => {
  assert.equal(askedIn('Built for Ajman.'), null);
  assert.equal(askedIn(`Here it is: ${ask('gulf-reader')}`), null);
  assert.equal(askedIn('{"ask":{"to":"a"}}'), null);
  assert.equal(askedIn('{"ask":{"to":"a","question":"q"},"x":1}'), null);
  assert.equal(askedIn(`\`\`\`json\n${ask('gulf-reader')}\n\`\`\``).to,
    'gulf-reader');
});

for (const silent of ['copywriter', 'web-developer']) {
  test(`ruled that the work stands, ${silent} never has it: held`, async () => {
    const w = openTalkWorld();
    let calls = 0;
    await assert.rejects(w.run((c) => {
      calls += 1;
      if (calls > 40) throw new Error('the calls never end');
      if (c.task.includes('You are above both')) {
        return '{"stands":true,"words":"Keep the line."}';
      }
      if (c.task.includes('"confirmed"')) {
        return JSON.stringify({ confirmed: c.agent !== silent,
          words: c.agent === silent ? 'Which line?' : 'I have it.' });
      }
      if (asked(c)) return ask('web-developer', 'Still unclear.');
      if (c.agent === 'web-developer') return 'Forty.';
      return ask('web-developer');
    }), { name: 'TalkHeld' });
    assert.ok(calls <= 40, `${calls} paid calls`);
    assert.notEqual(w.talks()[0].state, 'confirmed');
    assert.match(folderTalkProblems(w.dir)[0], /not confirmed/);
  });
}
