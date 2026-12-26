// LEDGER 5dj: the social packages are 12 and 24 pieces a month. The old
// sizes, 16 and 30, must not come back anywhere a package is described.
// The "30 most recent posts" of a study is another thing and passes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const book = JSON.parse(fs.readFileSync(
  path.join(root, 'org/packages.json'), 'utf8'));

// Phrases where 16 or 30 counts something that is not a package of ours.
// Each is named, so that a new one has to be added here with its reason.
const OTHER = new RegExp([
  // a costing sum of a sample job's stills, not a month's pieces
  String.raw`6 \+ 6 \+ 6 \+ 12 = 30`,
  // how many creators a campaign recruits
  String.raw`micro-creators \(10 to 30`,
  // a client's shop, its product photos: a sample case in an exam
  String.raw`sells 30 pieces|product set 30 pieces|Jewels: 30 pieces`,
  // the sample jewellery case again, quoting what that client asked
  String.raw`the 30 pieces and the "40|"30 pieces a week"`,
  // a test client's own order of stock, in a removal example
  String.raw`then remove it; 30 pieces`,
  // videos a study counted on a rival's page
  String.raw`; 16 videos\.`,
  // pictures of a study still to be looked at
  String.raw`all 30 pieces were viewed`,
  // a reviewer's proof task: a sample of work, not a package
  String.raw`sample thirty pieces from a batch`,
].join('|'));

const N = '(?<![\\d:.x])';
export const OLD_SIZE = new RegExp(N + '(?:' + [
  '(16|30|sixteen|thirty)[- ]pieces?\\b',
  '(16 (or|and) 30|30 (or|and) 16)\\b', '16[- ]videos?\\b',
  'package( [12]:)? (16|30)\\b', 'package ?[12]\\b[^.;]{0,30}'
    + '\\b(16|30) (a month|pieces|posts)\\b', '30 \\(6 static\\b',
  '4 static( posts?)?, 4 carousel', '6 static( posts?)?, 8 carousel',
  '8 motion( reels)? and 8\\b', '8 and 8\\b',
  '(four-a-week|daily)`? (16|17|30) posts\\b',
].join('|') + ')', 'gi');

/** The file as running text: line breaks and quote marks closed up. */
const flat = (text) => text.replace(/\s*\n\s*(?:(?:>|\/\/|\*)\s+|")?/g,
  ' ').replace(/",\s*/g, ' ');

const hits = (text) => [...flat(text).matchAll(OLD_SIZE)]
  .map((m) => flat(text).slice(Math.max(0, m.index - 30), m.index + 40))
  .filter((around) => !OTHER.test(around));

const DIRS = ['skills', 'evals', 'agents', 'org', 'packages', 'apps',
  'tools', 'docs/plan/capacity.md', 'docs/standards'];
// Records of what was true on their date, not descriptions of a package
// today: social-measure.json (runs made before 5dj) and the two ledger
// files, which quote the owner's earlier rules and follow LEDGER.md.
const SKIP = new RegExp(['node_modules', '/dist', '\\.next', 'social-measure',
  'package-sizes\\.test', 'org/ledger-(scope|supersedes)\\.json',
  // the review's tests quote the old sizes to show they are refused
  '/review-(split|briefing-count)\\.test'].join('|'));
const KIND = /\.(ts|tsx|mjs|js|json|md)$/;

function files(rel) {
  const at = path.join(root, rel);
  if (!fs.statSync(at).isDirectory()) return [rel];
  return fs.readdirSync(at).flatMap((n) => {
    const next = `${rel}/${n}`;
    return SKIP.test(next) ? [] : files(next);
  }).filter((f) => KIND.test(f));
}

test('5dj: package 1 is 12 a month, 3 of each form', () => {
  const [one] = book.packages;
  assert.equal(one.piecesPerMonth, 12);
  assert.deepEqual(one.perPeriod,
    { static: 3, carousel: 3, motion: 3, cinematic: 3 });
});

test('5dj: package 2 is 24 a month, 6 of each; videos split 6 and 6', () => {
  const [, two] = book.packages;
  assert.equal(two.piecesPerMonth, 24);
  assert.deepEqual(two.perPeriod,
    { static: 6, carousel: 6, motion: 6, cinematic: 6 });
  assert.deepEqual(two.videoChoice,
    { total: 12, default: { motion: 6, cinematic: 6 } });
});

test('5dj: no file sells 16 or 30 pieces', () => {
  const found = DIRS.flatMap(files).flatMap((f) =>
    hits(fs.readFileSync(path.join(root, f), 'utf8'))
      .map((h) => `${f}: ${h}`));
  assert.deepEqual(found, []);
});

test('5dj: the scan passes other numbers, fails a size', () => {
  for (const good of ['studies the 30 most recent posts', '9:16 videos',
    'cut 9:16 and 16:9', 'Arts 8.8 and 8.9']) {
    assert.deepEqual(hits(good), [], good);
  }
  for (const bad of ['16 pieces', '30-piece order', '16 or 30 a month',
    'their 16 videos', '8 and 8 by default', 'sell 16 or\n> 30 a']) {
    assert.equal(hits(bad).length, 1, bad);
  }
});

test('5dj: no package is named by its old week', () => {
  for (const f of ['apps/web/src/app/start/social/page.tsx',
    'org/client-arabic/groups/app-start-social.json']) {
    assert.doesNotMatch(fs.readFileSync(new URL(`../${f}`, import.meta.url),
      'utf8'), /(four|seven)[ -]posts[ -]a[ -]week/i, f);
  }
});
