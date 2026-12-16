// The owner's visual workflow (LEDGER 4kp, 4kq, 4ku) replaced older rules.
// This test fails when one of them comes back in a pack, an org file, an
// eval, the contract or a tool. Blender stays, but only where a real
// object must keep its exact shape.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SELF = 'tools/visual-flow-conflicts.test.mjs';
const SKIP_DIRS = new Set(['node_modules', '.git', 'lab', 'docs', 'agents',
  'site-v3', 'document-shapes', 'taste']);
const SOURCE = /\.(md|json|mjs|ts)$/;

function walk(dir, out = []) {
  const entries = fs.readdirSync(path.join(root, dir),
    { withFileTypes: true });
  for (const e of entries) {
    const rel = path.posix.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) walk(rel, out);
    } else if (SOURCE.test(e.name) && rel !== SELF) out.push(rel);
  }
  return out;
}

const files = ['skills', 'org', 'evals', 'tools', 'docs/standards',
  'packages/contract/src', 'packages/contract/tests/fixtures/marketing']
  .flatMap((d) => walk(d));
const text = new Map(files.map((f) => [f,
  fs.readFileSync(path.join(root, f), 'utf8')]));

// Rules the flow retired, anywhere in the sources above.
export const BANNED = [
  [/website-hero-from-scene/, 'the retired hero-from-scene playbook'],
  [/Website visuals: images, 3D and graphics/, 'the old visuals step'],
  [/images and 3D\s+with Blender/, 'images made with Blender by default'],
  [/hero from a Blender scene/i, 'a hero built from a Blender scene'],
  [/text-safe box into the Blender/i, 'a layout drawn in Blender first'],
  [/clay beauty with the box empty/i, 'a clay layout as the hero route'],
  [/live 3D scene \(the same look/i, 'the old live-scene route'],
  [/live scene that does not match the pictures/i,
    'the old live-scene route'],
  [/(owner|client) (picks|chooses|approves) (the|a|one) (concept|hero)/i,
    'the owner or client choosing a concept or picture'],
  [/client approves it before copy and visuals start/i,
    'the client approving the look before the pictures'],
  [/No lettering, logo or Arabic text inside a picture/,
    'no lettering as a blanket rule for site pictures'],
  [/motion (is )?(decided|chosen|set) before (the )?pictures/i,
    'motion decided before the pictures'],
  [/five different media|a different medium (for|on) each/i,
    'a rule that forces a different medium on every concept'],
  [/exactly five concepts are written/i,
    'five as the number written, not the approved set'],
];

// Website files: a count of concepts other than five is banned there.
const WEBSITE = /website|landing|hero|art-ordering/i;
const COUNT =
  /\b(three|two|four|six|3|2|4|6) (landing[- ]page |website )?concepts?\b/i;

/** Paragraphs that make Blender the website route without the exception. */
export function blenderProblems(body) {
  const ok = new RegExp('exact shape|packshot|real (object|product)|' +
    'never|not the route|only where|only for|only because|no blender|' +
    'not for', 'i');
  return body.split(/\n\s*\n/)
    .filter((p) => /blender/i.test(p) && /\b(hero|website|landing)\b/i.test(p))
    .filter((p) => !p.includes('?') && !ok.test(p));
}

test('no retired rule of the old visual workflow is left', () => {
  const found = [];
  for (const [f, body] of text) {
    for (const [re, what] of BANNED) {
      if (re.test(body)) found.push(`${f}: ${what}`);
    }
  }
  assert.deepEqual(found, []);
});

test('a website file names no concept count other than five', () => {
  const found = [...text].filter(([f, b]) => WEBSITE.test(f) && COUNT.test(b))
    .map(([f]) => f);
  assert.deepEqual(found, []);
});

test('Blender is the website route only for an exact shape', () => {
  const found = [...text].filter(([f]) => WEBSITE.test(f) &&
    !f.endsWith('.json') && !f.startsWith('packages/'))
    .flatMap(([f, b]) => blenderProblems(b)
      .map((p) => `${f}: ${p.slice(0, 60).replace(/\s+/g, ' ')}`));
  assert.deepEqual(found, []);
});

test('\"free of references\" always comes with \"the product stays\"', () => {
  const found = [...text].filter(([f, b]) => WEBSITE.test(f) ||
    f.includes('creative-director/'))
    .filter(([, b]) => /free of references/i.test(b) &&
      !/the product stays/i.test(b)).map(([f]) => f);
  assert.deepEqual(found, []);
});

test('the checker itself catches the old rules', () => {
  assert.ok(BANNED.some(([re]) => re.test('the owner picks the concept')));
  assert.ok(BANNED.some(([re]) => re.test('see website-hero-from-scene.md')));
  assert.equal(blenderProblems('The website hero is built in Blender.')
    .length, 1);
  assert.equal(blenderProblems('A website hero uses Blender only where ' +
    'a real object must keep its exact shape.').length, 0);
});
