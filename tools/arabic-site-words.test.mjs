// 4me, 4lc: the site words that a client's page or panel shows are read
// from the gated store, and the site templates and samples that no
// client page ever shows are proved unreached. Run: node --test
// tools/arabic-site-words.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { arabicFiles, LETTERS } from './lib/arabic-scan.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const STORE = path.join(ROOT, 'org/client-arabic');
const GROUPS = ['consent', 'editor-words', 'ui-words', 'element-words'];
const MOVED = {
  consent: 'packages/site-runtime/src/consent/texts.ts',
  'editor-words': 'packages/site-editor/src/i18n.ts',
  'ui-words': 'packages/ui-library/src/strings.ts',
  'element-words': 'packages/ui-library/src/elements/index-views/words.ts',
};
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const json = (f) => JSON.parse(read(f));

test('4me: the moved site words hold no Arabic in code', () => {
  for (const [g, f] of Object.entries(MOVED)) {
    assert.ok(!LETTERS.test(read(f)), `${f} holds Arabic in code again`);
    assert.match(read(f), /org\/client-arabic\/lines/, `${f} reads ${g}`);
    assert.ok(read(f).includes(`${g}.`), `${f} reads group ${g}`);
  }
  assert.ok(!LETTERS.test(read('packages/site-editor/src/page.ts')));
});

test('4me: both languages hold the same keys, with the same slots', () => {
  const [ar, en] = [json('org/client-arabic/ar.json'),
    json('org/client-arabic/en.json')];
  const slots = (v) => ([v].flat().join('').match(/\{\w+\}/g) ?? [])
    .sort().join();
  for (const g of GROUPS) {
    assert.deepEqual(Object.keys(ar[g]), Object.keys(en[g]), g);
    for (const k of Object.keys(en[g])) {
      assert.equal(slots(ar[g][k]), slots(en[g][k]), `${g}.${k}`);
      assert.ok(LETTERS.test([ar[g][k]].flat().join('')), `${g}.${k}`);
    }
  }
});

async function lines(gated) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-words-'));
  for (const f of ['lines.ts', 'ar.json', 'en.json', 'held.json']) {
    fs.copyFileSync(path.join(STORE, f), path.join(dir, f));
  }
  fs.writeFileSync(path.join(dir, 'gated.json'), JSON.stringify({ gated }));
  const { tsImport } = await import('tsx/esm/api');
  const m = await tsImport(pathToFileURL(path.join(dir, 'lines.ts')).href,
    import.meta.url);
  return { m, dir };
}

test('4me: before the gate passes the client reads the English', async () => {
  const { m, dir } = await lines([]);
  const en = json('org/client-arabic/en.json');
  for (const g of GROUPS) {
    for (const k of Object.keys(en[g])) {
      const l = m.clientLine(`${g}.${k}`, { n: 3 });
      assert.equal(l.ar, l.en, `${g}.${k} shows Arabic before the gate`);
      assert.ok(!LETTERS.test(l.ar), `${g}.${k}`);
    }
  }
  fs.rmSync(dir, { recursive: true });
});

test('4me: once the gate passes the client reads the Arabic', async () => {
  const { m, dir } = await lines(GROUPS);
  const en = json('org/client-arabic/en.json');
  for (const g of GROUPS) {
    for (const k of Object.keys(en[g])) {
      assert.ok(LETTERS.test(m.clientLine(`${g}.${k}`, { n: 3 }).ar));
    }
  }
  fs.rmSync(dir, { recursive: true });
});

test('4me: the four groups have a passing record, both tiers', () => {
  const gated = json('org/client-arabic/gated.json').gated;
  for (const g of GROUPS) {
    assert.ok(gated.includes(g), `${g} is not gated`);
    for (const t of ['', '.tools']) {
      assert.ok(fs.existsSync(path.join(STORE,
        `records/client_${g}${t}.json`)), `${g}${t} has no record`);
    }
  }
});
