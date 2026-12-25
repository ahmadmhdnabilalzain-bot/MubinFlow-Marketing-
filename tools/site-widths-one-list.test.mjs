// The settled widths (org/settled: 320, 390, 768, 1024, 1440, 1920 and a
// phone held sideways) live in one list. Every tool that takes pictures
// of a page takes its widths from it; a second list fails here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SITE_WIDTHS, SIDEWAYS, pageHeight, someWidths }
  from '../packages/contract/src/site-widths.mjs';
import { MARKETING_SITE_WIDTHS }
  from '../packages/contract/src/marketing-tools-check.ts';
import { WIDTHS as JUDGE } from '../packages/site-judge/src/widths.ts';
import { WIDTHS as BAR, viewportOf }
  from '../packages/site-check/src/bar/run.mjs';
import { QA_WIDTHS } from './lib/site-qa.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SHARED = 'packages/contract/src/site-widths.mjs';
// The files that open a client or built page to check or picture it.
const PAGE_TOOLS = ['packages/site-judge/src', 'packages/site-check/src',
  'packages/site-look/src', 'packages/web-capture/src',
  'packages/contract/src/marketing-tools-check.ts',
  'tools/lib/site-build', 'tools/lib/site-qa.mjs',
  'tools/lib/site-repair.mjs', 'tools/lib/page-clip.mjs'];
const SCREEN = [320, 360, 375, 390, 414, 768, 834, 844, 1024, 1280, 1366,
  1440, 1920];
const PHONE_SIZED = (n) => n < 500;

/** Each place a text keeps widths of its own, as words. */
export function secondLists(text) {
  const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  const found = [];
  for (const [all, body] of code.matchAll(/\[([\d\s,]+)\]/g)) {
    const n = body.split(',').map(Number).filter((x) => SCREEN.includes(x));
    if (n.length > 1 && n.some(PHONE_SIZED)) found.push(all);
  }
  const one = /\b(?:width|w)\s*:\s*(\d{3,4})\b|viewportOf\((\d+)\)/g;
  for (const m of code.matchAll(one)) {
    const n = Number(m[1] ?? m[2]);
    if (SCREEN.includes(n)) found.push(m[0]);
  }
  return found;
}

const files = (p) => (fs.statSync(p).isFile() ? [p]
  : fs.readdirSync(p).flatMap((f) => files(path.join(p, f))));

test('the list is the settled one, the sideways phone low', () => {
  assert.deepEqual([...SITE_WIDTHS], [320, 390, 768, 844, 1024, 1440, 1920]);
  assert.equal(SIDEWAYS, 844);
  assert.equal(pageHeight(844, 900), 390);
  assert.equal(pageHeight(390, 900), 900);
  assert.deepEqual(someWidths(390, 1440), [390, 1440]);
  assert.throws(() => someWidths(375), /375/);
});

test('the release checks run every settled width', () => {
  for (const list of [MARKETING_SITE_WIDTHS, JUDGE, BAR, QA_WIDTHS]) {
    assert.equal(list, SITE_WIDTHS);
  }
  assert.deepEqual(viewportOf(844), { width: 844, height: 390 });
});

test('no page tool keeps a second list', () => {
  const bad = PAGE_TOOLS.flatMap((p) => files(path.join(ROOT, p)))
    .filter((f) => /\.(ts|mjs)$/.test(f) && path.relative(ROOT, f) !== SHARED)
    .flatMap((f) => secondLists(fs.readFileSync(f, 'utf8'))
      .map((s) => `${path.relative(ROOT, f)}: ${s}`));
  assert.deepEqual(bad, []);
});

test('a planted second list is caught', () => {
  assert.equal(secondLists('const W = [390, 1440];').length, 1);
  assert.equal(secondLists('open({ width: 1366, height: 850 })').length, 1);
  assert.equal(secondLists('const film = [1080, 1920];').length, 0);
  assert.equal(secondLists('// was [390, 1440]').length, 0);
});
