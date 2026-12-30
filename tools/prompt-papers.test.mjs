// 5dt: no prompt names a paper the call does not carry. Every line of
// code that sends a seat to a guide, a bar, segments, a study, a page or
// a library is listed here with where that paper is carried.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { writerSystem } from './lib/maker-write.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const FILES = execFileSync('git', ['ls-files', '-co', '--exclude-standard',
  'tools/*.mjs', 'packages/*/src/*.ts'], { cwd: ROOT, encoding: 'utf8' })
  .split('\n').filter((f) => f && !/\.test\.|-cases\.|testkit|fake/.test(f)
    && fs.existsSync(path.join(ROOT, f)));
/** The strings of a file, comments left out, joined as one text. */
const spoken = (f) => (fs.readFileSync(path.join(ROOT, f), 'utf8')
  .split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n')
  .match(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g)
  ?? []).map((s) => s.slice(1, -1)).join('').replace(/\s+/g, ' ');

const PAPER = '(?:creative |quality |same )?(?:guide pages?|guides?|bar|'
  + 'segments|stud(?:y|ies)|librar(?:y|ies)|checklists?|playbooks?|packs?|'
  + 'handbook|manual)';
const SENDS = new RegExp('\\b(?:against|follow(?:ing)?|per|by|from) '
  + `(?:the|its|these|those|your) ${PAPER}\\b`, 'gi');
// only ever a paper of the old pool
const GONE = new RegExp('creative bar|same segments|pack files to|'
  + 'your (pack|checklist)\\b', 'i');

/** file -> [the words, where the paper is] */
const CARRIED = {
  'tools/lib/gen-loop.mjs': ['against the segments', 'in the task, above'],
  'tools/lib/gen-loop-chat.mjs': ['against the segments', 'loop segments'],
  'tools/lib/gen-loop-make.mjs': ['against the segments', 'in the task'],
  'tools/lib/film-bar-door.mjs': ['of the bar', 'THE BAR: lines inline'],
  'tools/lib/prompt-write.mjs': ['against the guides', 'guidesText(maker)'],
  'tools/lib/card-prompt-write.mjs': ['against the guides',
    'the guides, in the writer call'],
  'tools/lib/maker-write.mjs': ['following its guide',
    'the Guide sections'],
  // not a seat's prompt
  'packages/contract/src/marketing-org.ts': ['from the pack',
    'a duty naming the project plan\'s own pack'],
  'packages/domain-connect/src/plain.ts': ['from the guide',
    'told to the client, who holds the guide'],
  'packages/logo-library/src/pack-docs.ts': ['by the pack test',
    'a README for a developer'],
  'tools/client-memory-dry-run.mjs': ['against the bar', 'a printed head'],
  'tools/lib/film-bar.mjs': ['against the bar', 'a refusal message'],
};

test('no line of code names a paper only the old pool held', () => {
  const bad = FILES.filter((f) => f !== 'tools/lib/old-pool-cut.mjs')
    .flatMap((f) => GONE.exec(spoken(f)) ? [`${f}: ${GONE.exec(
      spoken(f))[0]}`] : []);
  assert.deepEqual(bad, []);
});

test('every paper a prompt sends a seat to is listed as carried', () => {
  const unlisted = FILES.flatMap((f) => (spoken(f).match(SENDS) ?? [])
    .filter(() => !CARRIED[f]).map((m) => `${f}: ${m}`));
  assert.deepEqual(unlisted, []);
});

test('the list holds no dead row', () => {
  for (const [f, [words]] of Object.entries(CARRIED)) {
    assert.ok(spoken(f).toLowerCase().includes(words.toLowerCase()),
      `${f}: ${words}`);
  }
});

test('the maker told of guide pages is given them', () => {
  const sent = writerSystem('nano-banana-pro');
  assert.match(sent, /following its guide pages/);
  assert.match(sent, /## Guide docs\/benchmarks\/makers\//);
});
