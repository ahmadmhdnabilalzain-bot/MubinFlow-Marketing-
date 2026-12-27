// Every browser that takes a page to be judged is started by one function:
// the headless shell wherever it stands (the full build calls its maker's
// hosts), and a browser that does not open is tried again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launchQuiet, quietExe }
  from '../packages/site-look/src/quiet-build.mjs';

const ROOT = new URL('..', import.meta.url).pathname;

function tree() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'browsers-'));
  const put = (f) => {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), '');
    return path.join(root, f);
  };
  return { root, put };
}

test('the shell of the same revision, or beside a lone browser', () => {
  const { put } = tree();
  const full = put('chromium-9/chrome-linux64/chrome');
  const lone = put('chromium');
  assert.equal(quietExe(full), full);
  const shell = put('chromium_headless_shell-9/x/chrome-headless-shell');
  assert.equal(quietExe(full), shell);
  assert.equal(quietExe(lone), shell);
});

test('a shell that stands as one file beside a lone browser', () => {
  const { put } = tree();
  const lone = put('chromium');
  const file = put('chromium_headless_shell');
  assert.equal(quietExe(lone), file);
});

test('a lone link to the full build gets that build\'s shell', () => {
  const { root, put } = tree();
  const full = put('cache/chromium-9/chrome-linux64/chrome');
  const shell = put('cache/chromium_headless_shell-9/x/headless_shell');
  const link = path.join(root, 'chromium');
  fs.symlinkSync(full, link);
  assert.equal(quietExe(link), fs.realpathSync(shell));
});

test('a browser that does not open is tried three times', async () => {
  let n = 0;
  const flaky = { launch: async (o) => {
    n += 1;
    if (n < 3) throw new Error('browserType.launch: Target closed');
    return o;
  } };
  assert.deepEqual(await launchQuiet(flaky, { args: ['-a'] }),
    { args: ['-a'] });
  n = -9;
  await assert.rejects(launchQuiet(flaky), /Target closed/);
  assert.equal(n, -6);
});

const STARTS = new RegExp(['(chromium|\\))\\s*\\.launch\\(',
  '\\bchromium\\s*\\.launchPersistentContext', 'launch\\(chromium,',
  '\\.launch\\(\\{\\s*(executablePath|args|\\.\\.\\.)',
  '\\.launch\\(options\\)'].join('|'));
const SKIP = /\.test\.|testkit|quiet-build/;

const sources = (top) => fs.readdirSync(path.join(ROOT, top),
  { withFileTypes: true }).flatMap((e) => {
  const at = `${top}/${e.name}`;
  if (e.isDirectory()) {
    return /^(node_modules|tests|dist|\.next)$/.test(e.name) ? []
      : sources(at);
  }
  return /\.(mjs|ts|js)$/.test(e.name) && !SKIP.test(e.name) ? [at] : [];
});

test('every browser start is the one launch, or named with why', () => {
  const found = [...sources('tools'), ...sources('packages')].filter((f) =>
    STARTS.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))).sort();
  const named = JSON.parse(fs.readFileSync(path.join(ROOT,
    'tools/fixtures/browser-starts.json'), 'utf8')).groups
    .flatMap((g) => g.files).sort();
  assert.deepEqual(found, named);
});
