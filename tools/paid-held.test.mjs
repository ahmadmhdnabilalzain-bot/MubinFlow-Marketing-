// A job the provider has is asked for until it says done or failed; what
// came is checked before it is filed; every held state has its one row.
// A scripted fal and real record files; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { madeBytes } from './lib/paid-kill-fal.mjs';
import { withUsage, jobDir } from './lib/usage.mjs';

const media = await import('../packages/media-gen/src/index.ts');
const JOB = 'INT-held';

const reply = (status, body, headers = {}) => ({ status, headers,
  body: typeof body === 'object' && !Buffer.isBuffer(body)
    ? Buffer.from(JSON.stringify(body)) : Buffer.from(body) });
const AT = 'https://queue.fal.run/x/requests/r-1';
const ACCEPTED = reply(200, { request_id: 'r-1', status_url: `${AT}/status`,
  response_url: AT, cancel_url: `${AT}/cancel` });
const DONE = reply(200, { status: 'COMPLETED' });
const RESULT = reply(200, { images: [{ url:
  'https://files.fal.media/r-1.png' }] });
const WHOLE = madeBytes(1);

/** `over`: { post, status, result, file } answers; a function is asked. */
function fal(over = {}) {
  const seen = { posts: 0 };
  const say = (k, d) => (typeof over[k] === 'function' ? over[k]()
    : over[k] ?? d);
  const http = async (r) => {
    if (r.method === 'POST') {
      seen.posts += 1;
      return say('post', ACCEPTED);
    }
    if (r.url.includes('files.fal.media')) {
      return say('file', reply(200, WHOLE));
    }
    return r.url.endsWith('/status') ? say('status', DONE)
      : say('result', RESULT);
  };
  return { http, seen };
}

/** One world: its own paid jobs and jobs folder. `ask(provider)` runs the
 * same picture again, as a rerun does; `rows()` the held rows. */
function world() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-held-'));
  const jobs = path.join(root, 'paid-jobs');
  const op = media.planFalOp('nano_banana_3', 'generate',
    { prompt: 'a loaf' }, { check: { notes: [], sections: [] } });
  const ask = (s) => withUsage({ job: JOB, step: 'held', root },
    () => media.runFalOp({ client: 'agency', planId: 'p', key: 'k',
      http: s.http, jobs, work: 'piece', timeoutMs: 10, filmDelivery: 'inline',
      sleep: async () => {}, ceilings: {}, references: [] }, op));
  const rows = () => {
    const f = path.join(jobDir(root, JOB), 'held.json');
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  };
  return { ask, rows };
}

test('failed lookups are not tries: asked until the provider has it, one '
  + 'row from the third', async () => {
  const w = world();
  const s = fal();
  const bad = [reply(200, { status: 'IN_PROGRESS' }), reply(404, {}),
    reply(503, {}), reply(503, {})];
  for (const [i, status] of bad.entries()) {
    const out = await w.ask(fal({ status, post: () => {
      s.seen.posts += 1;
      return ACCEPTED;
    } }));
    assert.equal(out.ok, false);
    assert.equal(w.rows().length, i >= 2 ? 1 : 0, `look ${i + 1}`);
  }
  assert.match(w.rows()[0].why, /paid, still working since/i);
  const out = await w.ask(s);
  assert.equal(out.ok, true, out.message);
  assert.equal(s.seen.posts, 1);
  assert.deepEqual(w.rows(), []);
});

const CUT = [['a cut picture', reply(200, WHOLE.subarray(0, 20))],
  ['an error page', reply(200, '<html>gateway error</html>')],
  ['short of its header', reply(200, WHOLE,
    { 'content-length': String(WHOLE.length + 9) })]];
for (const [name, file] of CUT) {
  test(`${name} is not filed: fetched again from the same job`, async () => {
    const w = world();
    const first = fal({ file });
    assert.equal((await w.ask(first)).ok, false);
    const then = fal();
    const out = await w.ask(then);
    assert.equal(out.ok, true, out.message);
    assert.deepEqual(Buffer.from(out.files[0]), WHOLE);
    assert.equal(first.seen.posts + then.seen.posts, 1);
  });
}

const HELD = [
  ['the provider says failed', { result: reply(422, { detail: 'no' }) },
    /paid, provider says failed/i],
  ['200 without an id', { post: reply(200, {}) }, /sent, answer lost/i],
  ['a 500 on the send', { post: reply(500, {}) }, /sent, answer lost/i],
  ['no answer to the send', { post: () => {
    throw new Error('socket hang up');
  } }, /sent, answer lost/i],
];
for (const [name, over, why] of HELD) {
  test(`held with its one row: ${name}`, async () => {
    const w = world();
    const s = fal(over);
    assert.equal((await w.ask(s)).ok, false);
    const [row, ...rest] = w.rows();
    assert.deepEqual(rest, []);
    assert.match(row.why, why);
    assert.equal(row.to, 'account-manager');
  });
}

test('a lost send is never made again by itself', async () => {
  const w = world();
  const lost = fal({ post: reply(500, {}) });
  await w.ask(lost);
  const later = fal();
  const out = await w.ask(later);
  assert.equal(out.ok, false);
  assert.equal(later.seen.posts, 0);
  assert.equal(w.rows().length, 1);
});
