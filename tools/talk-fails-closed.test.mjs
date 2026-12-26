// `received` fails closed: a talk left held throws, so a caller nobody
// thought of stops too. A caller that goes on must say why, on the call.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { makeDirections } from './lib/social-directions.mjs';
import { sources, treeOf } from './lib/talk-guard.mjs';
import { received, TalkHeld } from './lib/talk-seat.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const NO = '{"settled":false,"words":"The hour is missing."}';

const run = (say, more = {}) => {
  const talks = jobTalks();
  return { talks, done: received(talks, { prefix: 'direction/x',
    channel: 'direction', maker: 'copywriter',
    director: 'creative-director', say, material: () => 'v1',
    redo: async () => {}, ...more }) };
};
const silent = async () => 'hm';
const unmoved = async (_role, step) => ({ read: NO,
  rule: ruled('Say the hour.', false) })[step] ?? had('I have it.');

test('a talk that ends held throws, its reason in it, and is filed',
  async () => {
    for (const [say, why] of [[silent, /no answer/],
      [unmoved, /ruled and not acted on/]]) {
      const w = run(say);
      await assert.rejects(w.done, (e) => e instanceof TalkHeld
        && why.test(e.message) && e.talk === w.talks[0]);
    }
  });

test('a ruler that rules nothing throws the same error', async () => {
  const w = run(async (_r, step) => (step === 'read' ? NO : 'hm'));
  await assert.rejects(w.done, /gave no ruling/);
  const again = received(w.talks, { prefix: 'direction/x',
    channel: 'direction', maker: 'copywriter',
    director: 'creative-director', say: async () => 'hm',
    material: () => 'v1', redo: async () => {} });
  await assert.rejects(again, TalkHeld);
});

test('a caller that handles a held talk gets it, given a reason',
  async () => {
    const talk = await run(silent, { handlesHeld: 'kept provisional' }).done;
    assert.notEqual(talk.state, 'confirmed');
    await assert.rejects(run(silent, { handlesHeld: '' }).done, TalkHeld);
  });

test('the campaign directions stop on a silent writer', async () => {
  const option = (say) => ({ say, why: 'It fits.' });
  await assert.rejects(makeDirections({ model: 'm', brief: {},
    talks: jobTalks(),
    say: silent, ask: async () => ({ text: JSON.stringify({ pick: 1,
      options: [option('Morning bread'), option('A queue at the door'),
        option('The baker sleeps at last')] }) }) }), TalkHeld);
});

/** `f` on every node under `n`, with the nodes above it. */
function each(n, f, up = []) {
  f(n, up);
  for (const c of Object.values(n).flat()) {
    if (typeof c?.type === 'string') each(c, f, [...up, n]);
  }
}

const catches = (n) => (n.type === 'TryStatement' && n.handler !== null)
  || n.property?.name === 'catch';

/** Every call of `received`, and whether a catch could swallow its throw. */
function calls() {
  const out = [];
  for (const file of sources(path.join(ROOT, 'tools'))) {
    const text = fs.readFileSync(file, 'utf8');
    if (!/\breceived\b[^\n]*talk-seat\.mjs/.test(text)) continue;
    each(treeOf(text, file), (n, up) => {
      if (n.type !== 'CallExpression' || n.callee.name !== 'received') return;
      out.push({ at: `${path.relative(ROOT, file)}:${n.loc.start.line}`,
        caught: up.some(catches), reason: n.arguments[1].properties
          .find((x) => x.key?.name === 'handlesHeld')?.value });
    });
  }
  return out;
}

test('every caller stops on a held talk, or says why it goes on', () => {
  const all = calls();
  assert.ok(all.length >= 8, `${all.length} calls found`);
  assert.deepEqual(all.filter((c) => (c.reason
    ? !String(c.reason.value ?? '').trim() : c.caught)).map((c) => c.at), []);
});
