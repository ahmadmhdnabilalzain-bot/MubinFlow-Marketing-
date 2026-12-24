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

// We never host (LEDGER 4qt, 4rz): a launch ends with the zip and guide.
test('a website launch leaves going live to the client', () => {
  const launches = pages.filter((f) => /website-launch/.test(f));
  assert.equal(launches.length, 2);
  for (const file of launches) {
    assert.match(read(file), /Released?:? [^\n]*zip and/i, file);
    assert.doesNotMatch(read(file), /then code releases it: the\s+site/, file);
  }
});

// A logo symbol comes from a picture model, without letters (LEDGER 5be).
test('a logo routes page says how its symbol is made', () => {
  const routes = pages.filter((f) => /logo-routes\.md$/.test(f));
  assert.ok(routes.length >= 2, routes.join(' '));
  for (const file of routes) {
    assert.match(read(file),
      /picture model[\s\S]{0,80}(without|no)\s+letters/, file);
  }
});

// A reel runs 30 to 45 s as standard, up to 60 (LEDGER 4wi).
const REELS = {
  'skills/quality-reviewer/examples/nakhla-reel-beats-field.md':
    /a (\d+)-second reel/,
  'skills/trend-analyst/examples/budget-trend-bahar.md':
    /a weekly (\d+)-second reel/,
  'skills/social-media-manager/examples/video-brief-sahaab.md':
    /- Length: (\d+) seconds/,
};

test('a reel in these examples has the settled length', () => {
  for (const [file, pattern] of Object.entries(REELS)) {
    const seconds = Number(read(file).match(pattern)?.[1]);
    assert.ok(seconds >= 30 && seconds <= 60, `${file}: ${seconds}`);
  }
});

test('a starter for a brand site says it is not the whole depth', () => {
  const root = 'skills/web-developer/templates';
  const starters = fs.readdirSync(path.join(ROOT, root))
    .map((d) => `${root}/${d}/README.md`)
    .filter((f) => fs.existsSync(path.join(ROOT, f))
      && /(brand|studio) (site|page)/i.test(read(f).slice(0, 300)));
  assert.ok(starters.length >= 2, starters.join(' '));
  assert.deepEqual(starters.filter((f) => !read(f).includes('5bb')), []);
});

// A shorter film says it is an ad or a teaser, which keep their own length.
test('a film under 30 s says why it is not a reel length', () => {
  const short = {
    'quality-reviewer/examples/daleel-film-audit': /24 s: a paid\s+ad/,
    'quality-reviewer/examples/disclosure-record-film': /24-second[^.]*\bad\b/,
    'quality-reviewer/examples/disclosure-record-voice': /20-second Reels ad/,
    'generation-specialist/examples/dar-al-hilwa-sweets-film': /ad, 20 s/,
    'sound-designer/examples/sound-pass-rimal-film': /22-second roast ad/,
    'film-editor/examples/sahaab-video-deliverable': /22-second teaser/,
  };
  for (const [file, why] of Object.entries(short)) {
    assert.match(read(`skills/${file}.md`), why, file);
  }
});
