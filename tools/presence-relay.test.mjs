// The live-cursors relay (W-GAP-CURSORS): it passes a position to the
// other visitors of one room and keeps, logs and names nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, createRelay } from
  '../packages/site-runtime/relay/presence-relay.mjs';

const A = 'aaaaaaaa11', B = 'bbbbbbbb22';
const url = (q) => `http://site.example/mf-presence?${q}`;
const post = (room, body, h = {}) => new Request(url(`room=${room}`),
  { method: 'POST', body: typeof body === 'string' ? body
    : JSON.stringify(body), headers: h });

async function listen(relay, room, id) {
  const r = await relay.handle(new Request(url(`room=${room}&id=${id}`)));
  const rd = r.body.getReader(), dec = new TextDecoder(), got = [];
  const pump = (async () => {
    for (;;) {
      const { value, done } = await rd.read();
      if (done) return;
      for (const m of dec.decode(value).matchAll(/^data: (.*)$/gm)) {
        got.push(JSON.parse(m[1]));
      }
    }
  })().catch(() => undefined);
  return { r, got, stop: () => rd.cancel(), pump };
}
const tick = () => new Promise((d) => setTimeout(d, 20));

test('a move reaches the others of the room, not the sender', async () => {
  const relay = createRelay();
  const a = await listen(relay, '/home', A);
  const b = await listen(relay, '/home', B);
  assert.equal(a.r.headers.get('content-type'), 'text/event-stream');
  const r = await relay.handle(post('/home', { id: A, x: 0.25, y: 0.5 }));
  assert.equal(r.status, 204);
  await tick();
  assert.deepEqual(b.got, [{ id: A, x: 0.25, y: 0.5 }]);
  assert.deepEqual(a.got, []);
  await a.stop(); await b.stop(); relay.close();
});

test('another room hears nothing', async () => {
  const relay = createRelay();
  const a = await listen(relay, '/home', A);
  const c = await listen(relay, '/shop', B);
  await relay.handle(post('/home', { id: A, x: 0, y: 0 }));
  await tick();
  assert.deepEqual(c.got, []);
  await a.stop(); await c.stop(); relay.close();
});

test('a closed listener is told to the others as gone', async () => {
  const relay = createRelay();
  const a = await listen(relay, '/home', A);
  const b = await listen(relay, '/home', B);
  await a.stop(); await tick();
  assert.deepEqual(b.got, [{ id: A, gone: true }]);
  assert.deepEqual(relay.stats(), { rooms: 1, listeners: 1 });
  await b.stop(); await tick();
  assert.deepEqual(relay.stats(), { rooms: 0, listeners: 0 });
  relay.close();
});

test('only an id and a position pass; a name never does', async () => {
  assert.equal(clean(JSON.stringify({ id: A, x: 0.1, y: 0.2, name: 'Sara',
    ua: 'x', ip: '1.2.3.4' })), JSON.stringify({ id: A, x: 0.1, y: 0.2 }));
  assert.equal(clean('{"id":"A","x":0,"y":0}'), null);
  assert.equal(clean('{"id":"aaaaaaaa11","x":"0","y":0}'), null);
  assert.equal(clean('x'.repeat(200)), null);
  assert.equal(clean(JSON.stringify({ id: A, x: 9, y: -9 })),
    JSON.stringify({ id: A, x: 1, y: 0 }));
});

test('it refuses a bad room, a bad body and a bad verb', async () => {
  const relay = createRelay();
  assert.equal((await relay.handle(post('BAD ROOM', { id: A, x: 0, y: 0 })))
    .status, 400);
  assert.equal((await relay.handle(post('/home', 'junk'))).status, 400);
  assert.equal((await relay.handle(new Request(url('room=/home'),
    { method: 'PUT' }))).status, 405);
  assert.equal((await relay.handle(new Request(url('room=/home&id=x'))))
    .status, 400);
  assert.equal((await relay.handle(new Request(
    'http://site.example/elsewhere'))).status, 404);
  relay.close();
});

test('a page of another site is refused', async () => {
  const relay = createRelay();
  const h = (origin) => ({ origin, host: 'site.example' });
  const bad = await relay.handle(post('/home', { id: A, x: 0, y: 0 },
    h('https://evil.example')));
  assert.equal(bad.status, 403);
  const ok = await relay.handle(post('/home', { id: A, x: 0, y: 0 },
    h('https://site.example')));
  assert.equal(ok.status, 204);
  relay.close();
});

test('one id is held to its rate and a room to its size', async () => {
  const relay = createRelay({ perSecond: 3, maxPerRoom: 2 });
  const codes = [];
  for (let i = 0; i < 5; i++) {
    codes.push((await relay.handle(post('/home', { id: A, x: 0, y: 0 })))
      .status);
  }
  assert.deepEqual(codes, [204, 204, 204, 429, 429]);
  const a = await listen(relay, '/home', A);
  const b = await listen(relay, '/home', B);
  const third = await relay.handle(new Request(
    url('room=/home&id=cccccccc33')));
  assert.equal(third.status, 503);
  await a.stop(); await b.stop(); relay.close();
});

test('it sets no cookie, keeps no log, reads no address', async () => {
  const relay = createRelay();
  const r = await relay.handle(post('/home', { id: A, x: 0, y: 0 },
    { cookie: 'sid=1', 'x-forwarded-for': '1.2.3.4' }));
  assert.equal(r.headers.get('set-cookie'), null);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL(
    '../packages/site-runtime/relay/presence-relay.mjs', import.meta.url),
  'utf8');
  for (const word of ['console.', 'x-forwarded', 'remoteAddress', 'cookie',
    'writeFile', 'localStorage']) {
    assert.ok(!src.replace(/\/\/.*$/gm, '').includes(word),
      `the relay source names ${word}`);
  }
  relay.close();
});
