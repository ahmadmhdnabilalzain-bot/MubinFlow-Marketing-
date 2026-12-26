// LEDGER 4yj: the intake step runs the rival scan. The research port is
// a stand-in: no network, no paid call.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { signedIntake } from './lib/intake-testkit.mjs';
import { rivalsOf } from './lib/concept-rivals.mjs';
import { intakeRivalStep, livePorts, scanAtIntake, scanQueries }
  from './lib/rival-scan.mjs';

const NOW = new Date('2026-12-22T09:00:00Z');
const strong = (name) => ({ url: `https://${name}.com`, name,
  text: `# ${name}: fine jewellery since 1900\n${'detail '.repeat(300)}`,
  links: Array.from({ length: 30 }, (_, i) => `/p${i}`), categories: [] });
const SITES = { 'https://grandjewels.com': strong('grandjewels'),
  'https://tinyshop.ae': { ...strong('tinyshop'), text: 'Hello' },
  'https://onepage.com': { ...strong('onepage'), links: ['/'] } };

const hit = (url, title = 'Home') => ({ url, title, snippet: '' });
function ports(asked = []) {
  return { search: { search: async (q) => { asked.push(q); return [
    hit('https://www.grandjewels.com/en'), hit('https://tinyshop.ae'),
    hit('https://onepage.com'), hit('https://gone.com'),
    hit('https://en.wikipedia.org/wiki/Jewellery'),
    hit('https://news.example', 'The 10 biggest jewellers')]; } },
  sites: { read: async (url) => SITES[url] } };
}

function orderIn(extra = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-'));
  const order = { sector: 'retail', sectorWords: 'jewellery shop',
    intake: { file: path.join(dir, 'signed-intake.json') }, ...extra };
  const file = path.join(dir, 'order.json');
  // the intake the order names must be there to be read
  if (!extra.intake) {
    fs.writeFileSync(order.intake.file, JSON.stringify(signedIntake()));
  }
  fs.writeFileSync(file, JSON.stringify(order));
  return { dir, file, order };
}

test('4yj: worldwide leaders of the kind of service are asked for', () => {
  for (const q of scanQueries('jewellery shop')) {
    assert.match(q, /(largest|biggest).*jewellery shop/);
    assert.doesNotMatch(q, /UAE|Dubai/i);
  }
});

test('4yj: the intake step files strong sites and drops weak ones',
  async () => {
    const { dir, file, order } = orderIn();
    const asked = [];
    await intakeRivalStep(file, ports(asked));
    assert.equal(asked.length, 2);
    const filed = JSON.parse(fs.readFileSync(path.join(dir, 'rivals.json'),
      'utf8'));
    assert.deepEqual(filed.rivals.map((r) => r.name), ['grandjewels']);
    assert.deepEqual(filed.dropped.map((r) => r.name),
      ['tinyshop', 'onepage', 'gone']);
    assert.equal(rivalsOf(order).rivals.length, 1, 'the sheet reads it');
  });

test('4yj: a filed scan is kept, and a failed one refuses nothing',
  async () => {
    const { dir, order } = orderIn();
    const bad = { search: { search: async () => { throw new Error('down'); } },
      sites: { read: async () => undefined } };
    assert.match(await scanAtIntake(order, bad, NOW), /scan failed.*down/);
    fs.writeFileSync(path.join(dir, 'rivals.json'), '{"rivals":[]}');
    assert.match(await scanAtIntake(order, bad, NOW), /already filed/);
    assert.match(await scanAtIntake({}, bad, NOW), /no signed intake/);
  });

test('4yj: without a key nothing is called and the step says so',
  async () => {
    assert.equal(await livePorts({}), null);
    assert.match(await scanAtIntake(orderIn().order, null, NOW), /NOT RUN/);
  });

// the two commands are run for real, with no key, so nothing is called:
// each must still say what became of its scan
test('4yj: init and reintake both run the step', () => {
  const tool = fileURLToPath(new URL('./visual-flow.mjs', import.meta.url));
  const { MARKETING_CLAUDE_API_KEY: _key, ...env } = process.env;
  env.MF_USAGE_SERVICE ??= 'website';
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-cli-'));
  const signed = path.join(dir, 'signed.json');
  fs.writeFileSync(signed, JSON.stringify(signedIntake()));
  const order = path.join(dir, 'order.json');
  for (const args of [['init', order, '--intake', signed, '--client',
    'demo-bakery', '--order-id', 'o-1'],
  ['reintake', order, '--intake', signed]]) {
    const r = spawnSync(process.execPath, [tool, ...args],
      { encoding: 'utf8', env });
    assert.equal(r.status, 0, `${args[0]}: ${r.stdout}${r.stderr}`);
    assert.match(r.stdout, /rival scan NOT RUN/, `${args[0]} ran no scan`);
  }
});
