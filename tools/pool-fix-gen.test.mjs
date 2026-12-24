// Pool fix FIX-GEN (docs/briefs/pool-fixes-rulings.md R2, R3, R4, R7):
// the generation specialist and gemini packs teach only Nano Banana 3
// through fal for pictures and Muse Video 2.0 and Happy Wan for film;
// no other generator, no price table, no Arabic in an image prompt, no
// "AI" for our own work. A planted copy of each stale phrase must fail.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PACKS = ['skills/generation-specialist', 'skills/gemini'];
const OWN = [...PACKS,
  'docs/standards/skill-matrix-generation-specialist.md'];

const OTHER_MODELS = new RegExp([
  'higgsfield', '\\bkling\\b', 'seedance', 'runway',
  '\\bflux\\b(?! 3\\.1)', 'midjourney',
  'firefly', 'hunyuan', '\\bltx\\b', '\\bgrok\\b', '\\bsoul id\\b',
  'seedream', 'gpt[ -]?image', 'recraft', 'nano banana (2|pro)',
  'gemini[- ]omni', 'omni flash', '\\bveo\\b', '\\bsora\\b', 'stable diffusion',
  'comfyui', '\\bsdxl\\b', 'cinema studio', 'happyhorse', 'magi-2',
].join('|'), 'i');
const STALE = [
  [OTHER_MODELS, 'another generator is taught'],
  [/\bAI\b(?! (answer|Studio))/, 'the word AI for our own work (R7)'],
  [/\bAED\b(?!\s+[58],000)|price list|price sheet|unit prices/i,
    'a price is taught (R2)'],
  [/every (shot|plate|still)(?: and still)? (made )?twice/i,
    'every shot made twice (4k)'],
  [/reader panel|\[4cx pending\]|native reader/i, 'a person-in-the-loop check'],
  [/arabic[- ]text[- ]model[- ]test/i, 'the Arabic-in-image test (4qg)'],
];
const GONE = [
  'skills/generation-specialist/frameworks/higgsfield-index.md',
  'skills/generation-specialist/frameworks/unit-prices.md',
  'skills/generation-specialist/frameworks/model-families.md',
  'skills/generation-specialist/frameworks/runway-rates.md',
  'skills/generation-specialist/playbooks/arabic-text-model-test.md',
  'skills/generation-specialist/library/m9/sd-flux-workflows.md',
  'skills/gemini/omni-generate.md', 'skills/gemini/arabic-and-gulf.md',
  'skills/gemini/prices-and-quotas.md', 'skills/gemini/nano-banana.md',
];

export function staleIn(text) {
  const out = [];
  for (const [re, why] of STALE) if (re.test(text)) out.push(why);
  return out;
}

const walk = (p) => (fs.statSync(p).isDirectory()
  ? fs.readdirSync(p).flatMap((n) => walk(path.join(p, n))) : [p]);
const texts = () => OWN.flatMap((p) => walk(path.join(ROOT, p)))
  .filter((f) => f.endsWith('.md') && !/\/sources\.md$/.test(f))
  .map((f) => [path.relative(ROOT, f), fs.readFileSync(f, 'utf8')]);

test('the removed files stay removed', () => {
  assert.deepEqual(GONE.filter((f) => fs.existsSync(path.join(ROOT, f))),
    []);
});

test('no stale phrase in the generation specialist, gemini or the matrix',
  () => {
    const bad = texts().map(([f, t]) => [f, staleIn(t)])
      .filter(([, w]) => w.length);
    assert.deepEqual(bad, []);
  });

// A passing mention that a model is NOT used may stay (lead's ruling).
const NOT_USED = /midjourney|comfyui/i;
test('the exams expect only the current models', () => {
  const dir = path.join(ROOT, 'evals/generation-specialist');
  const bad = walk(dir).filter((f) => f.endsWith('.md')).filter((f) =>
    fs.readFileSync(f, 'utf8').split('\n').some((l) =>
      OTHER_MODELS.test(l) && !NOT_USED.test(l)));
  assert.deepEqual(bad.map((f) => path.relative(ROOT, f)), []);
});

test('planted stale copies fail', () => {
  assert.ok(staleIn('Route it through Higgsfield and Seedance 2.5.').length);
  assert.ok(staleIn('Say "made with AI" on the post.').length);
  assert.ok(staleIn('The price list holds each rate.').length);
  assert.ok(staleIn('Worst case: every shot made twice.').length);
  assert.ok(staleIn('Run the Arabic text model test first.').length);
  assert.deepEqual(staleIn('Nano Banana 3 through fal, two attempts.'), []);
});

test('the Arabic-in-image rule lives in one file and others link it', () => {
  const rule = 'skills/generation-specialist/frameworks/arabic-in-images.md';
  assert.ok(fs.existsSync(path.join(ROOT, rule)));
  const says = /no image or film model draws arabic/i;
  const hits = texts().filter(([, t]) => says.test(t)).map(([f]) => f);
  assert.deepEqual(hits, [rule]);
  assert.ok(says.test('No image or film model draws Arabic.'));
});

test('the gemini pack is for video notes only', () => {
  const t = fs.readFileSync(path.join(ROOT, 'skills/gemini/SKILL.md'),
    'utf8');
  assert.match(t, /video notes/);
  assert.match(t, /no pictures/);
  assert.doesNotMatch(t, /\[Omni/);
});
