// A worked example or template shows the rule kept: never only say it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// Every page that shows or fills a whole website (LEDGER 5bb).
export const isSite = (text) =>
  /^# .*\(`(website-concept|website-build|landing-page-build)`\)$/m.test(text)
  || /^Artifact id `(website-build|landing-page-build)`/m.test(text)
  || /^# Template: website-concept$/m.test(text);
const DEPTH = new RegExp('^[- ]*Depth[^:\\n]{0,30}:[^\\n]*'
  + '(\\n[^-\\n#][^\\n]*)*?(live 3D|film|3D made in advance)', 'm');
export const namesDepth = (text) => DEPTH.test(text);

const pages = ['examples', 'templates'].flatMap((kind) => fs.readdirSync(
  path.join(ROOT, 'skills')).flatMap((pack) => {
  const dir = `skills/${pack}/${kind}`;
  if (!fs.existsSync(path.join(ROOT, dir))) return [];
  return fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.md'))
    .map((f) => `${dir}/${f}`);
}));

test('every website example and template names its depth', () => {
  const sites = pages.filter((f) => isSite(read(f)));
  assert.ok(sites.length >= 6, sites.join(' '));
  assert.deepEqual(sites.filter((f) => !namesDepth(read(f))), []);
});

test('a flat website page is found', () => {
  const flat = '# Built (`website-build`)\n- Authored 3D: none.\n';
  assert.ok(isSite(flat));
  assert.ok(!namesDepth(flat));
  assert.ok(!namesDepth(`${flat}- Depth: none, a weekend grade.\n`));
  assert.ok(namesDepth(`${flat}- Depth: film. A short loop.\n`));
});
