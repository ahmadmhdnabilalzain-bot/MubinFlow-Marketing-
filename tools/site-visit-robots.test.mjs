// The visitor leaves alone a site whose robots file bars automated
// visitors: the check runs before the rented machine is asked anything.
import assert from 'node:assert/strict';
import test from 'node:test';
import { barred, robotsRefusal } from './lib/visit/robots.mjs';
import { main } from './site-visit.mjs';

const answer = (status, text = '') => async () =>
  new Response(text, { status });

test('barred: the group for everyone, the longest rule decides', () => {
  assert.equal(barred('User-agent: *\nDisallow: /', '/'), true);
  assert.equal(barred('User-Agent: a\nUser-agent: *\nDisallow: /', '/'),
    true);
  assert.equal(barred('User-agent: BadBot\nDisallow: /', '/'), false);
  assert.equal(barred('User-agent: *\nDisallow:', '/'), false);
  const some = 'User-agent: *\nDisallow: /\nAllow: /work # open\n';
  assert.equal(barred(some, '/work/one'), false);
  assert.equal(barred(some, '/shop'), true);
  assert.equal(barred('User-agent: *\nDisallow: /*.pdf$', '/a.pdf'), true);
  assert.equal(barred('User-agent: *\nDisallow: /*.pdf$', '/a'), false);
});

test('a group that names us decides over the one for everyone', () => {
  const named = 'User-agent: *\nAllow: /\n\nUser-agent: GPTBot\n'
    + 'User-agent: Claude-User\nDisallow: /\n';
  assert.equal(barred(named, '/'), true);
  assert.equal(barred('User-agent: *\nDisallow: /\n'
    + 'User-agent: Claude-User\nAllow: /', '/'), false);
  // a site that bars training crawlers only is open to a visitor
  assert.equal(barred('User-agent: *\nAllow: /\n'
    + 'User-agent: ClaudeBot\nDisallow: /', '/'), false);
});

test('a refusal names the site; a missing file or no answer opens',
  async () => {
    const at = 'https://closed.example/home';
    assert.match(await robotsRefusal(at,
      answer(200, 'User-agent: *\nDisallow: /')), /closed\.example bars/);
    assert.match(await robotsRefusal(at, answer(403)), /answers 403/);
    assert.equal(await robotsRefusal(at, answer(404, 'x')), null);
    assert.equal(await robotsRefusal(at, async () => {
      throw new Error('no route');
    }), null);
  });

test('open asks first and never reaches the machine when barred',
  async () => {
    const asked = [];
    const d = { state: () => ({ id: 'm' }),
      robots: async (u) => (u.includes('closed') ? 'closed bars' : null),
      call: async (_s, cmd, a) => { asked.push([cmd, a.url]);
        return { ok: true }; } };
    await assert.rejects(main(['open', 'https://closed.example/'], d),
      /closed bars/);
    assert.deepEqual(asked, []);
    await main(['open', 'https://free.example/'], d);
    assert.deepEqual(asked, [['open', 'https://free.example/']]);
  });
