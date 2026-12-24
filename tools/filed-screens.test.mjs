// Filed pictures reach the order: as screens with their source, date and
// permission; a picture nobody placed is named, never guessed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withFiled, syncFiledScreens } from './lib/filed-screens.mjs';
import { screenAssetsOf } from './lib/preview-screens.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'filed-'));
const order = JSON.parse(fs.readFileSync(
  'jobs/mubinflow-ae-site/order.json', 'utf8'));
const { screenAssets: _a, agencyCaptures: _c, ...bare } = order;
const LIVE = order.screenAssets.map((a) => a.product)[0];

const filed = (name, product) => ({ bytes: Buffer.from('png'),
  record: { name, product, source: 'https://client.example/',
    date: '2026-12-24T10:00:00.000Z', permission: 'client: yes, use it' } });

test('a filed picture becomes a screen with where it came from', () => {
  const dir = tmp();
  const { after, skipped } = withFiled(bare, [filed('board', LIVE)], dir);
  assert.deepEqual(skipped, []);
  const [a] = screenAssetsOf(after);
  assert.equal(a.id, 'board');
  assert.equal(a.product, LIVE);
  const [c] = after.agencyCaptures;
  assert.equal(c.date, '2026-12-24');
  assert.equal(c.allowedBy, 'client: yes, use it');
  assert.equal(c.sha256.length, 64);
  // the same again changes nothing
  assert.deepEqual(withFiled(after, [filed('board', LIVE)], dir).after,
    after);
});

test('a picture of no known product is named, not guessed', () => {
  const two = { ...bare };
  const { after, skipped } = withFiled(two, [filed('x', 'No such')], tmp());
  assert.equal(after, two);
  assert.match(skipped[0], /x: which live product/);
});

test('an order with no product store is left alone', async () => {
  const file = path.join(tmp(), 'order.json');
  await syncFiledScreens(file, { read: () => { throw new Error('read'); },
    write: () => { throw new Error('wrote'); } });
  assert.equal(fs.existsSync(`${file}.store`), false);
});

test('the `next` command reads what the product store holds', async () => {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(bare));
  const h = await import('../packages/host-file/src/index.ts');
  const { realClock } = await import('./lib/make-host.mjs');
  const r = await h.openFileHost(`${file}.store`,
    { clock: realClock(), allowInsideRepository: true });
  assert.ok(r.ok);
  const put = await r.host.ports.files.put(bare.client,
    { purpose: 'evidence', bytes: new Uint8Array([1, 2, 3]),
      extension: 'png' });
  assert.ok(put.ok);
  const made = await r.host.ports.store.create(bare.client, 'web-material',
    { client: bare.client, name: 'board', ref: put.ref, from: 'walk',
      source: 'https://client.example/', date: '2026-12-24T10:00:00Z',
      permission: 'client: yes, use it', shows: 'the board', product: LIVE,
      width: 800, height: 600, covered: [] });
  assert.ok(made.ok, made.message);
  await r.host.close();
  const { runCommand } = await import('./lib/visual-flow-commands.mjs');
  const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
  const write = (f, o) => fs.writeFileSync(f, JSON.stringify(o));
  await runCommand('next', file, null, {}, { read, write });
  assert.equal(read(file).screenAssets[0].id, 'board');
  assert.equal(read(file).agencyCaptures[0].source,
    'https://client.example/');
});

test('the screens list is written by the step, from each record', () => {
  const dir = tmp();
  const one = filed('board', LIVE);
  one.record.shows = 'The board of open work.';
  withFiled(bare, [one], dir);
  withFiled(bare, [one], dir);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,
    'screens.json'), 'utf8')), [{ id: 'board', file: 'board.png',
    shows: 'The board of open work.' }]);
});
