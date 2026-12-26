// `init` and `reintake` rewrite no intake name: a whole path is kept as
// typed, a relative one is taken from the repository root alone. A named
// intake that cannot be read is said, never read as "no answers".
process.env.MF_USAGE_SERVICE ??= 'website';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { signedIntake } from './lib/intake-testkit.mjs';
import './lib/ts-load.mjs';
import { signedIntake as picturesIntake } from './lib/client-pictures.mjs';
import { hasArabic } from './lib/card-text-rules.mjs';
import { intakeFile } from './lib/need-sources.mjs';
import { intakeOf } from './lib/order-context.mjs';
import { screenNames } from './lib/preview-screens.mjs';
import { signedBriefVersion } from './lib/read-brief.mjs';
import { clientLangOf } from './lib/read-back.mjs';
import { answersOf, carriedText } from './lib/read-carry.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const flow = (cwd, ...a) => spawnSync('node', [tool, ...a],
  { encoding: 'utf8', cwd });
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const folder = (base) => fs.mkdtempSync(path.join(base, 'name-'));
const put = (file) => {
  fs.writeFileSync(file, JSON.stringify(signedIntake()));
  return file;
};
const WHO = ['--client', 'demo-bakery', '--order-id', 'o-1'];
const init = (cwd, order, name) => flow(cwd, 'init', order, '--intake', name,
  ...WHO);

test('a whole path is kept as typed, inside the repository or not', (t) => {
  for (const base of [os.tmpdir(), root]) {
    const dir = folder(base);
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const intake = put(path.join(dir, 'intake.json'));
    const order = path.join(dir, 'order.json');
    const r = init(os.tmpdir(), order, intake);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(read(order).intake.file, intake);
  }
});

test('from the root a relative path is kept as typed', (t) => {
  const dir = folder(root);
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  put(path.join(dir, 'intake.json'));
  const order = path.join(dir, 'order.json');
  const name = `${path.basename(dir)}/intake.json`;
  const r = init(root, order, name);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(read(order).intake.file, name);
});

test('from any other folder a relative path is refused, saying what to '
  + 'type', () => {
  const dir = folder(os.tmpdir());
  put(path.join(dir, 'intake.json'));
  const order = path.join(dir, 'order.json');
  const r = init(dir, order, 'intake.json');
  assert.equal(r.status, 1);
  assert.match(r.stdout, /--intake \S*name-\S*\/intake\.json/);
  assert.ok(r.stdout.includes(root), 'names the folder');
  assert.equal(fs.existsSync(order), false);
});

test('an old bare name works from its folder; from elsewhere the refusal '
  + 'names the file, the order and what to type', () => {
  const dir = folder(os.tmpdir());
  const order = path.join(dir, 'order.json');
  const made = init(os.tmpdir(), order, put(path.join(dir, 'intake.json')));
  assert.equal(made.status, 0, made.stdout);
  const old = read(order);
  old.intake.file = 'intake.json';
  fs.writeFileSync(order, JSON.stringify(old));
  const next = put(path.join(dir, 'next.json'));
  const no = flow(os.tmpdir(), 'reintake', order, '--intake', next);
  assert.equal(no.status, 1);
  for (const part of ['intake.json', order, `--intake ${next}`]) {
    assert.ok(no.stdout.includes(part), `${part}: ${no.stdout}`);
  }
  const yes = flow(dir, 'reintake', order, '--intake', next);
  assert.equal(yes.status, 0, yes.stdout + yes.stderr);
  assert.equal(read(order).intake.file, next);
});

const READERS = { answersOf, carriedText, pictures: picturesIntake,
  briefVersion: signedBriefVersion, clientLang: clientLangOf, hasArabic,
  intakeFile, intakeOf, uploads: screenNames };

test('a named intake that cannot be read is thrown by every reader', () => {
  const dir = folder(os.tmpdir());
  const cut = path.join(dir, 'cut.json');
  fs.writeFileSync(cut, '{"a');
  for (const file of [path.join(dir, 'gone.json'), cut]) {
    const order = { orderId: 'o', client: 'c',
      intake: { kind: 'chat', file } };
    for (const [name, fn] of Object.entries(READERS)) {
      assert.throws(() => fn(order), /intake .* cannot be read/, name);
    }
  }
  assert.deepEqual(answersOf({}), {});
});
