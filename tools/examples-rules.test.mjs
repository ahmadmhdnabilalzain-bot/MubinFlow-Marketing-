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

// 4wi: a reel film is 30 to 45 s, up to 60; an ad keeps its own length.
test('the retimed film chains are reel length', () => {
  const films = {
    'quality-reviewer/examples/daleel-film-audit': /Length (\d+) s,/,
    'quality-reviewer/examples/disclosure-record-film': /(\d+)-second/,
    'quality-reviewer/examples/disclosure-record-voice': /(\d+)-second reel/,
    'sound-designer/examples/sound-pass-rimal-film': /(\d+)-second roast/,
    'film-editor/examples/sahaab-video-deliverable': /(\d+)-second reel/,
  };
  for (const [file, how] of Object.entries(films)) {
    const n = Number(read(`skills/${file}.md`).match(how)?.[1]);
    assert.ok(n >= 30 && n <= 60, `${file}: ${n}`);
  }
  assert.match(read('skills/generation-specialist/examples/'
    + 'dar-al-hilwa-sweets-film.md'), /Reels ad, 20 s/);
});

// 4qg, lead Unit B: our type step sets lettering, never a picture model.
test('no picture prompt asks the model for lettering', () => {
  const page = read('skills/generation-specialist/examples/qahwa-pictures.md');
  const prompts = [...page.matchAll(/- prompt: ([\s\S]*?)\n- model:/g)];
  assert.ok(prompts.length >= 3);
  const asks = prompts.map((m) => m[1]).filter((p) =>
    /reading\s+"|lettering that|the words?\s+"/i.test(p));
  assert.deepEqual(asks, []);
  assert.doesNotMatch(page, /words in the picture: (?!none)/);
});

// 4qt, 4rz: we hand over files; we host nothing and hold no password.
test('launch and change sets hand over, with no password of the client', () => {
  assert.match(read('skills/project-manager/templates/website-launch.md'),
    /Website hand-over: release zip/);
  const places = ['templates/seo-change-set.md', 'tools.md']
    .map((f) => `skills/seo-specialist/${f}`)
    .concat('skills/web-developer/playbooks/technical-seo-changes.md');
  for (const f of places) {
    assert.match(read(f).replace(/\s+/g, ' '), new RegExp('ready package, or '
      + 'applied only where the client gave access by their platform\'s own '
      + 'grant and pressed yes for that very set'), f);
  }
});
