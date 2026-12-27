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

const TAKERS = ['packages/site-look/src', 'packages/site-check/src',
  'packages/site-judge/src', 'packages/arabic-check/src',
  'tools/lib/page-seen.mjs', 'tools/lib/page-seen-states.mjs'];

test('no file that takes a page launches a browser itself', () => {
  const files = TAKERS.flatMap((t) => (/\.mjs$/.test(t) ? [t]
    : fs.readdirSync(path.join(ROOT, t), { recursive: true })
      .map((f) => `${t}/${f}`).filter((f) => /\.(ts|mjs)$/.test(f))));
  const own = files.filter((f) => !f.endsWith('/quiet-build.mjs')
    && /(chromium|\)\s*)\.launch\(/.test(fs.readFileSync(path.join(ROOT, f),
      'utf8')));
  assert.deepEqual(own, []);
});
