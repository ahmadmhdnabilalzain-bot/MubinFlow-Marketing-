// LEDGER 4yj, for every client: the sheet's rivals are those scanned for
// this client's own kind of service; a scan made for another client or
// an earlier service is redone and never read; the client is never their
// own rival. The research port is a stand-in: no network, no paid call.
import { serviceWords } from './lib/concept-rivals.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rivalNames, rivalsOf } from './lib/concept-rivals.mjs';
import { conceptSheet } from './lib/concept-sheet.mjs';
import { scanAtIntake } from './lib/rival-scan.mjs';

const NOW = new Date('2026-12-23T09:00:00Z');
const site = { text: `# Fine work since 1990\n${'detail '.repeat(300)}`,
  links: Array.from({ length: 30 }, (_, i) => `/p${i}`) };
const ports = (...hosts) => ({
  search: { search: async () => hosts.map((h) => ({
    url: `https://${h}`, title: 'Home' })) },
  sites: { read: async () => site } });

function orderFor(client, sectorWords, o = {}) {
  const dir = o.dir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'every-'));
  const intake = path.join(dir, `intake-${client}.json`);
  fs.writeFileSync(intake, JSON.stringify({ floor: o.site
    ? { site: { value: o.site } } : {} }));
  return { dir, order: { client, sector: 'retail', sectorWords,
    intake: { file: intake }, records: [],
    actions: [{ action: 'Book a visit', target: '/book' }] } };
}
const names = (order) => rivalsOf(order).rivals.map((r) => r.name);

test('4yj: a new kind of service is scanned again, the old list is kept '
  + 'aside and never read', async () => {
  const { dir, order } = orderFor('c1', 'jewellery shop');
  await scanAtIntake(order, ports('gems.com'), NOW);
  assert.deepEqual(names(order), ['gems']);
  const changed = { ...order, sectorWords: 'law firm' };
  assert.deepEqual(names(changed), [], 'the jeweller\'s list is not read');
  assert.deepEqual(rivalNames(changed), []);
  assert.match(await scanAtIntake(changed, null, NOW), /NOT RUN/);
  assert.match(await scanAtIntake(changed, ports('counsel.com'), NOW),
    /scan filed/);
  assert.deepEqual(names(changed), ['counsel']);
  assert.ok(fs.readdirSync(dir).some((f) => /superseded/.test(f)));
  assert.match(await scanAtIntake(changed, ports('x.com'), NOW),
    /already filed/);
});

test('4yj: two clients whose intakes share a folder never share rivals',
  async () => {
    const a = orderFor('a', 'jewellery shop');
    const b = orderFor('b', 'jewellery shop', { dir: a.dir });
    await scanAtIntake(a.order, ports('gems.com'), NOW);
    assert.deepEqual(names(b.order), []);
    await scanAtIntake(b.order, ports('pearls.com'), NOW);
    assert.deepEqual(names(b.order), ['pearls']);
  });

test('4yj: the client\'s own site is never filed as a rival', async () => {
  const { order } = orderFor('noor', 'jewellery shop',
    { site: 'https://www.noorgold.ae/' });
  const line = await scanAtIntake(order, ports('noorgold.com',
    'noorgold.ae', 'gems.com'), NOW);
  assert.match(line, /1 kept/);
  assert.deepEqual(names(order), ['gems']);
});

test('4yj: an order that names no kind of service is not scanned',
  async () => {
    const { dir, order } = orderFor('c2', '');
    const line = await scanAtIntake({ ...order, sector: '' },
      ports('anything.com'), NOW);
    assert.match(line, /names no kind of service/);
    assert.ok(!fs.existsSync(path.join(dir, 'rivals.json')));
  });

test('4yj: a list filed by hand is read as it is', () => {
  const { dir, order } = orderFor('c3', 'software');
  fs.writeFileSync(path.join(dir, 'rivals.json'), JSON.stringify({
    readOn: '2026-12-21', rivals: [{ name: 'Big', line: 'x' }] }));
  assert.deepEqual(names(order), ['Big']);
});

test('4yg, 4yj: the concept sheet shows the rivals of the order\'s data',
  async () => {
    const { order } = orderFor('c4', 'jewellery shop');
    await scanAtIntake(order, ports('gems.com'), NOW);
    const t = conceptSheet(order).text;
    assert.match(t, /## Rivals the buyer also sees[^\n]*2026-12-23/);
    assert.match(t, /- gems: Fine work since 1990/);
    assert.doesNotMatch(conceptSheet({ ...order, sectorWords: 'bakery' })
      .text, /gems|## Rivals/);
  });

test('a long description is shortened by rule, never swapped for an id',
  () => {
    const long = 'Family dental clinic for children and adults, open late, '
      + 'with braces, implants and whitening in Deira and Sharjah';
    const words = serviceWords({ sector: 'health-clinics',
      sectorWords: long });
    assert.equal(words, 'Family dental clinic for children and adults');
    const run = serviceWords({ sector: 'health-clinics', sectorWords:
      'we make handmade oud perfumes incense burners and gift boxes for '
      + 'weddings and the Eid season' });
    assert.ok(run.split(' ').length <= 12);
    assert.ok(run.startsWith('we make handmade oud perfumes'), run);
    assert.doesNotMatch(run, /(and|for|the|with|in|of)$/);
    assert.doesNotMatch(run, /health clinics/);
    // no words at all: nothing is searched, and the scan says why
    assert.equal(serviceWords({ sector: 'health-clinics' }), '');
  });
