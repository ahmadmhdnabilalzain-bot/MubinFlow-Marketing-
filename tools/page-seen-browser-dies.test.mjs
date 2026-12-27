// A browser that fails is no word on the page: the look starts a fresh one
// and takes the page again, three times by itself, and only then says the
// browser is why it cannot be told.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { seenOf } from './lib/page-seen.mjs';

const site = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dies-'));
  fs.writeFileSync(path.join(dir, 'index.html'),
    '<!doctype html><title>A</title><h1>Fresh bread</h1>');
  return dir;
};

/** Kills the browser of the first `times` looks, each once. */
const killing = (times) => {
  const dead = new Set();
  return { seen: dead, taking: async (take, at, ...a) => {
    if (dead.size < times && !dead.has(at.browser)) {
      dead.add(at.browser);
      await at.browser.close();
    }
    return take(at, ...a);
  } };
};

test('a browser that dies once: a fresh one looks again', async () => {
  const k = killing(1);
  const got = await seenOf(site(), { taking: k.taking });
  assert.equal(got.cannot, undefined);
  assert.ok(got.mark);
});

test('a browser that always dies: three tries, then it is named',
  async () => {
    const k = killing(99);
    const got = await seenOf(site(), { taking: k.taking });
    assert.match(got.cannot, /the browser failed 3 times/);
    assert.equal(k.seen.size, 3);
  });

test('a browser that will not open is asked three times, not nine',
  async (t) => {
    const launch = t.mock.method(chromium, 'launch', async () => {
      throw new Error('browserType.launch: Target page, context or browser '
        + 'has been closed');
    });
    const got = await seenOf(site());
    assert.match(got.cannot, /the browser did not open/);
    assert.equal(launch.mock.callCount(), 3);
  });
