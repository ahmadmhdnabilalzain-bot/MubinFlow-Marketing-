// LEDGER 4wx: the client app's visuals are made by our agents through
// the order flow, never drawn by hand or by a side brief. The look the
// app had when this check was built is listed with its bytes; after
// that a new or changed visual needs the record of the order that made
// it (org/app-visuals.json). No app order can make one yet.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { appVisualFaults, HAND_MADE, visualFiles }
  from './lib/app-visuals.mjs';

const list = () => JSON.parse(fs.readFileSync('org/app-visuals.json'));

test('4wx: every app visual is as listed, or made by an order', () => {
  assert.ok(visualFiles('.').length >= 6);
  assert.deepEqual(appVisualFaults('.', list()), []);
});

test('4wx: planted: a hand-made or changed visual fails', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'av-'));
  const put = (f, text) => {
    fs.mkdirSync(path.join(root, path.dirname(f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), text);
  };
  const css = HAND_MADE.find((f) => f.endsWith('app-tokens.css'));
  put(css, 'a{}');
  put('apps/web/public/hero.svg', '<svg/>');
  const says = (l) => appVisualFaults(root, l).join('; ');
  assert.match(says({ files: {} }), /app-tokens.css: no record/);
  assert.match(says({ files: { [css]: { sha256: 'old' },
    'apps/web/public/hero.svg': { sha256: 'x' } } }),
  /hero.svg: not the app.s old look[\s\S]*tokens.css: changed by hand/);
});

test('4wx: an order record holding those bytes lets a visual in', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'av-'));
  const f = 'apps/web/public/hero.svg';
  fs.mkdirSync(path.join(root, 'apps/web/public'), { recursive: true });
  fs.writeFileSync(path.join(root, f), '<svg/>');
  const [[, sha256]] = visualFiles(root);
  const made = { files: { [f]: { sha256, order: 'order.json' } } };
  assert.match(appVisualFaults(root, made).join(), /holds no record/);
  fs.writeFileSync(path.join(root, 'order.json'),
    JSON.stringify({ records: [{ file: f, sha256 }] }));
  assert.deepEqual(appVisualFaults(root, made), []);
});
