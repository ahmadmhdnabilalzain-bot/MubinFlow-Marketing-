// A person's release opens the talk the row names, on every shelf the code
// writes; a row that opens nothing stays and says so (LEDGER 5ef).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

/** Every name the code writes talks under, with one case of each; a new
 * one with no case here is red. `list`: the file is the list itself. */
const SHELVES = [
  ['talks.json'], ['app-directions-talks.json'], ['app-judging-talks.json'],
  ['brief-talks.json'], ['interaction-module-talks.json'],
  ['lettering-talks.json'], ['module-talks.json'], ['opening-talks.json'],
  ['website-build-talks.json'], ['talks-card-1.json'], ['talks-p9.json'],
  ['talks-brief-p1.json'],
  ['docs/j1-step.talks.json'], ['docs/step-signoff-talks.json'],
  ['docs/j1-step.talks.json'], ['cache/talk-arabic-k1.json', 'object'],
  ['talks/talk-copy.json', 'one'],
];
/** Data files of the code, not shelves of talks. */
const OTHER = ['../../org/talk-content.json', 'org/talk-work.json',
  'org/talk-channels.json', 'tools/lib/talk-orders.json',
  '../../org/talk-channels.json', '../../org/talk-lifts.json'];

const held = () => ({ id: 'copy', asker: 'creative-director',
  to: 'copywriter', state: 'answered', turns: [{ by: 'copywriter',
    kind: 'event', text: 'gave no confirmation.', refusal: true,
    silent: true, at: '2026-12-26T00:00:00.000Z' }] });
const row = { kind: 'held', order: 'J-1', matter: 'copy', talk: 'copy',
  seat: 'copywriter', to: 'account-manager', why: 'Held.',
  at: '2026-12-26T00:00:00.000Z' };

function world(rows = [row]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'every-shelf-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ jobNumber: 'J-1',
    approvals: rows }));
  return { dir, order };
}

const put = (dir, name, shape) => {
  const file = path.join(dir, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const v = shape === 'one' ? held()
    : shape === 'object' ? { talks: [held()] } : [held()];
  fs.writeFileSync(file, JSON.stringify(v));
  return file;
};

const say = { matter: 'copy', words: 'Look again.', by: 'account-manager' };

for (const [name, shape] of SHELVES) {
  test(`${name}: the release opens its talk and takes the row`, async () => {
    const { dir, order } = world();
    const file = put(dir, name, shape);
    await releaseRow(order, 'J-1', say);
    assert.match(fs.readFileSync(file, 'utf8'), /"released": *true/);
    assert.deepEqual(openRows(order, 'J-1'), []);
  });
}

test('a row whose talk the release opened nowhere stays and says so',
  async () => {
    const { dir, order } = world([row, { ...row, matter: 'p1/copy' }]);
    put(dir, 'talks-p1.json');
    await releaseRow(order, 'J-1', say);
    const left = openRows(order, 'J-1').find((r) => r.matter === 'copy');
    assert.equal(left, undefined, 'a piece talk has its own row');
    const alone = world();
    put(alone.dir, 'talks.json');
    fs.writeFileSync(path.join(alone.dir, 'talks.json'), JSON.stringify(
      [{ ...held(), turns: [{ ...held().turns[0], silent: false }] }]));
    await releaseRow(alone.order, 'J-1', { ...say, clock: true,
      words: '' });
    const [kept] = openRows(alone.order, 'J-1');
    assert.match(kept.why, /opened no talk/);
  });

test('every talk file name in the code has a case', () => {
  const lib = new URL('./lib/', import.meta.url);
  const names = new Set();
  for (const f of fs.readdirSync(lib, { recursive: true }).map(String)) {
    if (!f.endsWith('.mjs') || /test|standin|cases/.test(f)) continue;
    const text = fs.readFileSync(new URL(f, lib), 'utf8');
    for (const [, n] of text.matchAll(
      /['`]([\w./${}()-]*talks?[\w.${}()-]*\.json)['`]/g)) names.add(n);
  }
  const shape = (n) => new RegExp(`^${n.replace(/\$\{[^}]*\}/g, '~')
    .replace(/[.()]/g, '\\$&').replaceAll('~', '.+')}$`);
  const lost = [...names].filter((n) => !OTHER.includes(n) && !SHELVES.some(
    ([s]) => shape(n.replace(/^-/, '${x}-')).test(path.basename(s))));
  assert.deepEqual(lost, []);
});
