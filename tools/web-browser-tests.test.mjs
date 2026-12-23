// Every browser test in the site tools has a time limit and closes its
// browser when it fails: a test file that opens one (itself, or through
// a live script) takes `test` from the browser testkit, and every launch
// is kept so that it is closed whatever happens.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MINE = /^(web-|block|stage|ui-|preview|floor|leaders|rival|horizonx)/;
const BARE = /\bchromium\s*\.\s*launch\(|\bpw\.launch\(/;
const read = (f) => fs.readFileSync(f, 'utf8');
const files = fs.readdirSync(HERE).filter((f) => MINE.test(f)
  && f.endsWith('.test.mjs') && f !== path.basename(fileURLToPath(
  import.meta.url))).map((f) => path.join(HERE, f));
const liveImports = (f) => [...read(f).matchAll(
  /(?:from |import\()\s*'(\.\/live\/[^']+)'/g)]
  .map((m) => path.join(HERE, m[1]));
const launches = (f) => /\blaunch\(/.test(read(f));
// a file that asks whether a browser is here also drives one, through a
// bake or the site gate
const asks = (f) => /findChromium|pw-browsers|CHROMIUM_PATH/.test(read(f));
const browsing = files.filter((f) => launches(f) || asks(f)
  || liveImports(f).some(launches));

test('the site tools have browser tests to hold to the rule', () => {
  assert.ok(browsing.length >= 12, String(browsing.length));
});

test('each browser test file takes its time limit from the testkit', () => {
  const taken = new RegExp("^import test\\b[^;]*from\\s+"
    + "'\\./lib/web-browser-testkit\\.mjs';", 'm');
  const without = browsing.filter((f) => !taken.test(read(f)))
    .map((f) => path.basename(f));
  assert.deepEqual(without, []);
});

test('no launch in a browser test, or in its live script, is loose', () => {
  const all = [...new Set([...browsing, ...browsing.flatMap(liveImports)])];
  assert.deepEqual(all.filter((f) => BARE.test(read(f)))
    .map((f) => path.relative(HERE, f)), []);
});

const HANGS = `import test, { launch } from '${HERE}/lib/`
  + `web-browser-testkit.mjs';
import { createRequire } from 'node:module';
const { chromium } = createRequire('${HERE}/../packages/site-runtime/`
  + `package.json')('playwright-core');
const { findChromium } = await import(
  '${HERE}/../packages/site-look/src/chromium.ts');
test('never ends', { timeout: 4000 }, async () => {
  const b = await launch(chromium, { executablePath: findChromium() });
  console.log('PID', process.pid);
  await (await b.newPage()).waitForFunction(() => false, null,
    { timeout: 0 });
});
`;

test('a browser test that never ends is cut off and nothing is left',
  { timeout: 90000 }, () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hang-'));
    const file = path.join(dir, 'hang.test.mjs');
    fs.writeFileSync(file, HANGS);
    const env = { ...process.env, TMPDIR: dir };
    delete env.NODE_TEST_CONTEXT;
    const r = spawnSync(process.execPath, ['--import',
      import.meta.resolve('tsx'), '--test', file],
    { encoding: 'utf8', timeout: 60000, env });
    assert.equal(r.signal, null, 'the run ended by itself');
    assert.match(r.stdout, /timed out after 4000ms/);
    const left = execFileSync('ps', ['-eo', 'args'], { encoding: 'utf8' })
      .split('\n').filter((l) => l.includes(dir) && /chrom/i.test(l));
    assert.deepEqual(left, []);
  });
