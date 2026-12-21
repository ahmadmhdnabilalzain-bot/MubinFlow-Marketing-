// `screens`: the product screens recorded on the order (screenAssets),
// each refusal with no write, a repeat that changes nothing, and the
// card sheet listing them. Runs on a temporary copy of the site order;
// no model call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { screensCommand } from './lib/visual-flow-screens.mjs';
import { assetLines } from './lib/concept-sheet.mjs';
import { screenFile } from './lib/preview-screens.mjs';

const DIR = 'docs/briefs/site-v3-client/screens/marketing';
const ORDER = 'jobs/mubinflow-ae-site/order.json';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, v) => fs.writeFileSync(f,
  `${JSON.stringify(v, null, 2)}\n`);
const assets = () => read(path.join(DIR, 'assets.json'));

/** A throwaway copy of the order and its store. */
function copyOrder(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'screens-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'order.json');
  fs.copyFileSync(ORDER, file);
  fs.cpSync(`${ORDER}.store`, `${file}.store`, { recursive: true });
  return { dir, file };
}

const history = (file) => {
  const d = path.join(`${file}.store`, 'store');
  return fs.readdirSync(d).map((f) => fs.readFileSync(path.join(d, f),
    'utf8')).join('').split('\n').filter(Boolean).length;
};

/** Runs the command on `rows`; says whether anything was written. */
async function run(t, rows) {
  const { dir, file } = copyOrder(t);
  const list = path.join(dir, 'assets.json');
  if (rows !== undefined) write(list, rows);
  const before = [fs.readFileSync(file, 'utf8'), history(file)];
  const said = [];
  t.mock.method(console, 'log', (l) => said.push(l));
  t.mock.method(console, 'error', (l) => said.push(l));
  const was = process.exitCode;
  await screensCommand(file, { assets: list }, { read, write });
  const refused = process.exitCode === 1;
  process.exitCode = was;
  const wrote = fs.readFileSync(file, 'utf8') !== before[0]
    || history(file) !== before[1];
  return { file, list, refused, wrote, said: said.join('\n') };
}

const one = () => assets()[0];
const REFUSALS = [
  ['no list file', undefined, /no readable/],
  ['an empty list', [], /lists no screen/],
  ['a missing picture', [{ ...one(), file: `${DIR}/gone.png` }],
    /no file/],
  ['a file outside the repository', [{ ...one(), file: '/etc/hostname' }],
    /outside the repository/],
  ['a duplicate id', [one(), one()], /listed twice/],
  ['a product that is not live', [{ ...one(), product: 'MubinFlow - HR' }],
    /not a live product/],
  ['an entry not whole', [{ id: 'x', file: one().file }],
    /needs id, product and file/],
  ['an entry that is not an object', [null], /needs id, product and file/],
];

for (const [name, rows, why] of REFUSALS) {
  test(`refused with no write: ${name}`, async (t) => {
    const r = await run(t, rows);
    assert.equal(r.refused, true);
    assert.equal(r.wrote, false);
    assert.match(r.said, why);
  });
}

test('a link that leaves the repository is refused', async (t) => {
  const link = `${DIR}/zz-test-link.png`;
  fs.symlinkSync('/etc/hostname', link);
  t.after(() => fs.rmSync(link, { force: true }));
  const r = await run(t, [{ ...one(), file: link }]);
  assert.deepEqual([r.refused, r.wrote], [true, false]);
});

test('records the screens once; the intake is never touched', async (t) => {
  const intake = read(ORDER).intake.file;
  const signed = fs.readFileSync(intake, 'utf8');
  const start = history(copyOrder(t).file);
  const r = await run(t, assets());
  const order = read(r.file);
  assert.deepEqual(order.screenAssets, assets());
  assert.equal(history(r.file), start + 1);
  const again = fs.readFileSync(r.file, 'utf8');
  await screensCommand(r.file, { assets: r.list }, { read, write });
  assert.equal(fs.readFileSync(r.file, 'utf8'), again);
  assert.equal(history(r.file), start + 1);
  assert.equal(fs.readFileSync(intake, 'utf8'), signed);
  const sheet = assetLines(order).join('\n');
  for (const a of assets()) {
    assert.ok(sheet.includes(a.id.replace(/-/g, ' ')), a.id);
    assert.equal(screenFile(a.id, order), path.resolve(a.file));
  }
});

test('a later list updates by id and keeps the rest', async (t) => {
  const r = await run(t, assets().slice(0, 2));
  write(r.list, [{ ...assets()[0], file: assets()[1].file }]);
  await screensCommand(r.file, { assets: r.list }, { read, write });
  const kept = read(r.file).screenAssets;
  assert.deepEqual(kept.map((a) => a.id), assets().slice(0, 2)
    .map((a) => a.id));
  assert.equal(kept[0].file, assets()[1].file);
});

test('every screen is labelled as fictional demo data', () => {
  for (const r of read(path.join(DIR, 'screens.json'))) {
    assert.equal(r.label, 'Example: demo with fictional data', r.id);
    assert.equal(r.file, `${r.id}.png`);
  }
});
