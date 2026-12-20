import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PACKS = [
  'social-media-manager', 'community-manager', 'film-editor',
  'sound-designer', 'performance-lead', 'scrapecreators',
].map((p) => `skills/${p}`);
const DOCS = [
  'docs/standards/fixture-clients.md',
  'docs/standards/skill-matrix-sound-designer.md',
  'docs/standards/video-sheets.md',
];
const SKIP = new Set([
  'skills/social-media-manager/owner-terms.md',
  'skills/sound-designer/owner-terms.md',
]);

function walk(rel, out = []) {
  const abs = path.join(ROOT, rel);
  if (fs.statSync(abs).isFile()) {
    if (rel.endsWith('.md') && !SKIP.has(rel)) out.push(rel);
    return out;
  }
  for (const e of fs.readdirSync(abs)) walk(`${rel}/${e}`, out);
  return out;
}

export function files() {
  return [...PACKS, ...DOCS].flatMap((p) => walk(p));
}

// Stale phrases that must not come back. Each is [name, regex].
export const STALE = [
  ['arabic pending marker', /\[4cx pending\]/],
  ['white dialect default', /white dialect/i],
  ['three-reader panel', /three-reader panel/i],
  ['reader panel on film', /reader[- ]panel/i],
  ['frames reader tool', /viewer-frames/],
  ['second reading by gemini', /stt-gemini/],
  ['gemini speech', /Gemini speech/],
  ['gemini music guide', /gemini music-guide/],
  ['publish in the role line', /plan, publish, moderate/],
  ['zernio read before', /Zernio\]\([^)]*\): read before/],
  ['pan-region cut', /pan-MENA/],
  ['our fee figure', /AED 3,000 per period|4hq, 4ml/],
  ['paid scrape cost line', /ScrapeCreators, 150 credits/],
  ['twelve post window', /last 12 posts/],
  ['agency retainer', /agency retainer/i],
  ['two rounds included', /Two rounds are included/],
  ['code drawn art', /drawn in code/],
  ['fee multiplier', /multiplies by 5/],
  ['ebu target', /R ?128/],
];

// Phrases that must appear in exactly one file of the unit.
export const ONE_SOURCE = [
  ['dialect sentence', /No platform gives dialect advice/],
  ['site read paragraph', /The host reads the client's site once/],
];

export function findStale(text) {
  return STALE.filter(([, re]) => re.test(text)).map(([n]) => n);
}

test('no stale phrase in the unit files', () => {
  const bad = [];
  for (const f of files()) {
    if (f.endsWith('sources.md')) continue;
    const hits = findStale(fs.readFileSync(path.join(ROOT, f), 'utf8'));
    if (hits.length) bad.push(`${f}: ${hits.join(', ')}`);
  }
  assert.deepEqual(bad, []);
});

test('each duplicated rule lives in one file', () => {
  for (const [name, re] of ONE_SOURCE) {
    const at = files().filter((f) =>
      re.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    assert.equal(at.length, 1, `${name}: ${at.join(', ')}`);
  }
});

test('the 11 platform playbooks link the Arabic register file', () => {
  const dir = 'skills/social-media-manager/playbooks';
  const plats = fs.readdirSync(path.join(ROOT, dir))
    .filter((f) => /^platform-.*\.md$/.test(f) && f !== 'platform-strategy.md');
  assert.equal(plats.length, 11);
  for (const f of plats) {
    const t = fs.readFileSync(path.join(ROOT, dir, f), 'utf8');
    assert.match(t, /frameworks\/arabic-register\.md/, f);
  }
});

test('the reply window figure is stated once, in the community skill', () => {
  const dir = 'skills/community-manager/playbooks';
  const names = [
    'triage-the-shift.md', 'write-reply-sets-and-holding-line.md',
  ];
  for (const f of names) {
    const t = fs.readFileSync(path.join(ROOT, dir, f), 'utf8');
    assert.doesNotMatch(t, /inside 15 minutes/, f);
    assert.match(t, /SKILL\.md#operating-principles/, f);
  }
  const s = fs.readFileSync(
    path.join(ROOT, 'skills/community-manager/SKILL.md'), 'utf8');
  assert.match(s, /reply window is 15 minutes/);
  assert.match(s, /Owner rule \(4gj, 4hq, 4hr, 4uo\)/);
});

test('scrapecreators is marked held and the social packs say so', () => {
  const s = fs.readFileSync(
    path.join(ROOT, 'skills/scrapecreators/SKILL.md'), 'utf8');
  assert.match(s, /HELD \(4ic\)/);
  assert.match(s, /## Held \(4ic\)/);
});

test('video briefs link the video sheets and do not copy them', () => {
  for (const f of [
    'skills/social-media-manager/templates/video-brief.md',
    'skills/film-editor/templates/video-deliverable.md',
  ]) {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.match(t, /docs\/standards\/video-sheets\.md/, f);
    assert.doesNotMatch(t, /Visual anchors|Realism guardrails/, f);
  }
});

test('a planted copy of every stale phrase fails', () => {
  const planted = [
    'Arabic lines stay `[4cx pending]`.',
    'register: white dialect',
    'the three-reader panel must pass',
    'read by the reader panel',
    'read by viewer-frames',
    'second reading (stt-gemini.ts)',
    '## Gemini speech',
    'before mastering (gemini music-guide.md)',
    'Load to plan, publish, moderate, report',
    '- [Zernio](../zernio/SKILL.md): read before connecting',
    'two cuts for pan-MENA',
    'paid ads management at AED 3,000 per period',
    '- ScrapeCreators, 150 credits: 0.28',
    'Capture the price page and last 12 posts',
    'plus the agency retainer',
    'Two rounds are included in every order',
    'the source was drawn in code',
    'it multiplies by 5',
    'mix to R 128 s1',
  ];
  assert.equal(planted.length, STALE.length);
  for (const [i, text] of planted.entries()) {
    assert.equal(findStale(text).length >= 1, true, STALE[i][0]);
  }
  const copy = 'No platform gives dialect advice; the choice is ours.';
  assert.equal(ONE_SOURCE[0][1].test(copy), true);
});
