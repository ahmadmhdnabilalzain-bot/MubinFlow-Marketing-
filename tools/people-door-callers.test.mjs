// Who can reach the people door, walked over the source: each caller is
// listed here and every call it makes names its piece. No website code is
// among them. A new caller, or a call with no piece, turns this red.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKIP = /node_modules|\/dist\/|\.test\.|testkit|-cases\.mjs$/;

const sources = (dir) => fs.readdirSync(path.join(ROOT, dir),
  { withFileTypes: true }).flatMap((e) => {
  const at = `${dir}/${e.name}`;
  if (SKIP.test(`/${at}/`) || SKIP.test(at)) return [];
  if (e.isDirectory()) return sources(at);
  return /\.(mjs|mts|ts|tsx)$/.test(at) && !at.endsWith('.d.mts')
    ? [at] : [];
});

const code = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8')
  .replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');

// a module reaches the door by importing it, or a road that opens it
const DOOR = new RegExp('(from\\s+|import\\()\\s*[\'"][^\'"]*people-door'
  + '|\\bfalDoor\\b[^;]*social-people'
  + '|\\b(pictureOrStandIn|makePicture)\\b[^;]*social-pictures');

/** Each module that reaches the door, and why it may. */
const KNOWN = {
  'packages/host-prod/tests/lost-answer-social-world.ts':
    'a test kit: a stand-in maker behind the picture road',
  'tools/social-film-board.mjs': 'a reel\'s storyboard shots',
  'tools/social-order-scenario.mjs': 'pictures with nobody asked for',
  'tools/fixtures/gen-loop-scenario.mjs': 'pictures with nobody asked for',
  'tools/lib/paid-kill-roads.mjs': 'the paid tests\' own take',
  'tools/lib/preview-image.mjs': 'the table of models only',
  'tools/lib/social-genfilm-portrait.mjs': 'a film\'s speaker or guest',
  'tools/lib/social-order-design.mjs': 'a social post\'s frames',
  'tools/lib/social-order-draw.mjs': 'a social post\'s cover and slides',
  'tools/lib/social-order-seams.mjs': 'hands the picture road on',
  'tools/lib/social-people.mjs': 'the set of frames, and the door re-named',
  'tools/lib/social-pictures.mjs': 'the picture road',
};
/** Where a door they were handed is called. */
const HANDED = ['tools/lib/social-scenes.mjs',
  'tools/lib/social-own-scene.mjs'];

/** The object a call opens with, braces matched. */
function object(text, from) {
  let depth = 0;
  for (let i = from; i < text.length; i += 1) {
    if (text[i] === '{') depth += 1;
    if (text[i] === '}') depth -= 1;
    if (!depth) return text.slice(from, i + 1);
  }
  return text.slice(from);
}
const CALL = /\b(?:edit|make|peopleShot|placeShot|pictures)\((?:o,\s*)?(?=\{)/g;
const calls = (file) => {
  const text = code(file);
  return [...text.matchAll(CALL)].filter((m) => !text.slice(0, m.index)
    .endsWith('function ')).map((m) => object(text, m.index + m[0].length));
};

test('the people door is reached only by the listed modules', () => {
  const found = [...sources('tools'), ...sources('packages')]
    .filter((f) => f !== 'tools/lib/people-door.mjs' && DOOR.test(code(f)));
  assert.deepEqual(found.sort(), Object.keys(KNOWN).sort());
  assert.deepEqual(found.filter((f) => /site|web|page/i.test(f)), []);
});

test('every call of the door names its piece', () => {
  const made = [...Object.keys(KNOWN), ...HANDED]
    // the scenario asks for nobody: the door is not opened for it
    .filter((f) => !f.endsWith('-scenario.mjs'))
    .flatMap((f) => calls(f).map((c) => [f, c]));
  assert.ok(made.length >= 7, 'the calls are seen');
  assert.deepEqual(made.filter(([, c]) => !/\bpiece\b/.test(c)), []);
});

test('the scenarios ask the picture road for no people', () => {
  const scenarios = Object.keys(KNOWN).filter((k) =>
    k.endsWith('-scenario.mjs'));
  assert.ok(scenarios.length, 'no scenario is listed');
  for (const f of scenarios) {
    assert.doesNotMatch(code(f), /people:/, f);
  }
});
