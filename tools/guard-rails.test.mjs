// Guards that stand on their own: the ledger digest is current, no role
// file states a price, and no site template carries a scroll library.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { digestFiles } from './lib/ledger-digest.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('a rule changed in the ledger needs its digest written again', () => {
  const digests = digestFiles(ROOT);
  assert.ok(digests.length > 0);
  for (const d of digests) {
    assert.equal(read(d.file), d.text, `${d.file} is stale: run `
      + 'node tools/rules-digest.mjs');
  }
});

// the one figure allowed: the owner's cost check figure (4gq), no price
const COST_CHECK = /about AED 300 to 400, under\s+500/;

// a currency beside a figure, in either order and script
const MONEY = String.raw`(?:AED|Dhs?\.?|dirhams?|د\.إ|درهم|دراهم)`;
const FIGURE = String.raw`[\d\u0660-\u0669]`;
const PRICE = new RegExp(`${MONEY}\\s?${FIGURE}|${FIGURE}\\s?${MONEY}`, 'i');

test('no role file states a price', () => {
  const agents = fs.readdirSync(path.join(ROOT, 'agents'));
  assert.ok(agents.length > 20);
  const priced = agents.filter((a) => PRICE
    .test(read(`agents/${a}/agent.md`).replace(COST_CHECK, '')));
  assert.deepEqual(priced, []);
});

const SCROLL = new RegExp('locomotive-scroll|\\blenis\\b|smooth-scrollbar|'
  + 'ScrollSmoother', 'i');
const templates = () => [...fs.readdirSync(path.join(ROOT, 'skills'))
  .map((s) => `skills/${s}/templates`), 'packages/site-workspace/starters']
  .filter((d) => fs.existsSync(path.join(ROOT, d)));

test('no site template carries a banned scroll library', () => {
  const found = [];
  for (const dir of templates()) {
    for (const f of fs.readdirSync(path.join(ROOT, dir), { recursive: true,
      withFileTypes: true })) {
      const at = path.relative(ROOT, path.join(f.parentPath, f.name));
      if (f.isFile() && !/node_modules/.test(at) && SCROLL.test(read(at))) {
        found.push(at);
      }
    }
  }
  assert.ok(templates().length > 1);
  assert.deepEqual(found, []);
});
