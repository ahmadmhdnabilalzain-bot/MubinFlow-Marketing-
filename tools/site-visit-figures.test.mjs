// The figures of a page: an empty-cache load at desktop and phone size,
// counted from the network's own events, on a stand-in machine.
import assert from 'node:assert/strict';
import test from 'node:test';
import { collect, summarise } from './lib/visit/agent/figures.mjs';
import { run, standIn } from './lib/visit/standin.mjs';

const ev = (id, url, type, bytes) => [
  ['Network.requestWillBeSent', { requestId: id, type, request: { url } }],
  ['Network.loadingFinished', { requestId: id, encodedDataLength: bytes }]];

test('bytes by kind, and the 3D files with their sizes', () => {
  const rows = collect([...ev('1', 'https://a/x.glb?v=2', 'Fetch', 4096),
    ...ev('2', 'https://a/t.ktx2', 'Fetch', 2048),
    ...ev('3', 'https://a/i.js', 'Script', 1024),
    ...ev('4', 'data:image/png;base64,xx', 'Image', 10)]);
  const s = summarise(rows);
  assert.deepEqual([s.requests, s.totalKb, s.modelCount, s.textureCount],
    [3, 7, 1, 1]);
  assert.deepEqual(s.models, [{ file: 'x.glb', kb: 4 }]);
  assert.equal(s.kbByType.Fetch, 6);
});

test('figures: both sizes, then the page is put back as it was',
  async () => {
    const m = standIn();
    const base = m.send;
    m.send = async (method, params) => {
      await base(method, params);
      if (method === 'Page.reload' && m.net) {
        m.net.push(...ev('1', 'https://a/m.glb', 'Fetch', 1024));
      }
    };
    m.evaluate = async () => ({ firstPictureMs: 600, loadEventMs: 900,
      heightPx: 1080 });
    const r = await run(m, 'figures');
    assert.equal(r.desktop.modelCount, 1);
    assert.equal(r.phone.fps, 60);
    assert.ok(r.desktop.networkQuietMs !== null);
    assert.equal(m.mode, 'desktop');
    const cache = m.log.filter((l) => l[0] === 'Network.setCacheDisabled')
      .map((l) => l[1].cacheDisabled);
    assert.deepEqual(cache, [true, false]);
    await run(m, 'record', { on: 'on' }).catch(() => {});
  });

test('every 3D file and texture is listed, each name whole', () => {
  const long = `${'n'.repeat(90)}.glb`;
  const list = [...Array(25).keys()].flatMap((i) => [
    ...ev(`m${i}`, `https://a/${i}-${long}`, 'Fetch', 1024),
    ...ev(`t${i}`, `https://a/${i}.ktx2`, 'Fetch', 1024)]);
  const s = summarise(collect(list));
  assert.deepEqual([s.models.length, s.textures.length], [25, 25]);
  assert.equal(s.models[0].file, `0-${long}`);
});
