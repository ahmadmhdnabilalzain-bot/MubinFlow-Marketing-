// The webgl-budget gate may follow the shared pixel ratio helper, and is
// no weaker for it: each planted fault still draws the finding.
import test from 'node:test';
import assert from 'node:assert/strict';
import { scanText } from './check-ui-bans.mjs';
import { capsByHelper, helperMax } from './lib/ui-bans-helper-cap.mjs';

const REL = 'packages/site-runtime/src/shaders/x.ts';
const IMPORT = 'import { pixelRatioCap, type Env } from "../capabilities";\n';
const GOOD = IMPORT + 'const r = new THREE.WebGLRenderer();\n'
  + 'r.setPixelRatio(pixelRatioCap(env));\n'
  + 'new IntersectionObserver(f);\n'
  + "matchMedia('(prefers-reduced-motion: reduce)');\n";
const helper = (max) => 'export function pixelRatioCap(env: Env): number {\n'
  + `  return Math.min(env.dpr, phone ? 1.5 : ${max});\n}\n`;
const why = (text, rel = REL) => scanText(rel, text)
  .filter((f) => f.rule === 'webgl-budget').map((f) => f.why).join('|');
const ok = (text, max = 2) =>
  capsByHelper({ rel: REL, text }, () => helper(max));

test('the real helper, imported, called and observed, is accepted', () => {
  assert.equal(why(GOOD), '');
  assert.equal(ok(GOOD), true);
});

test('a helper whose maximum is 3, or unreadable, is refused', () => {
  assert.equal(ok(GOOD, 3), false);
  assert.equal(helperMax(helper(3)), 3);
  assert.equal(helperMax('export function pixelRatioCap() {\n'
    + '  return window.devicePixelRatio;\n}\n'), Infinity);
});

test('imported but never called still draws the finding', () => {
  const t = GOOD.replace('(pixelRatioCap(env))', '(3)');
  assert.match(why(t), /pixel ratio/);
});

test('a same-named local or another file\'s function is refused', () => {
  const local = GOOD.replace(IMPORT,
    'const pixelRatioCap = (e) => 4;\n');
  assert.match(why(local), /pixel ratio/);
  assert.match(why(GOOD.replace('../capabilities', './capabilities')),
    /pixel ratio/);
  assert.match(why(GOOD, 'packages/other/src/x.ts'), /pixel ratio/);
  assert.match(why(GOOD + 'function f(pixelRatioCap) {}\n'), /pixel ratio/);
});

test('a missing pause, or a commented one, is refused', () => {
  for (const bad of ['', '// new IntersectionObserver(f);',
    "document.addEventListener('visibilitychange', f);"]) {
    const t = GOOD.replace('new IntersectionObserver(f);', bad);
    assert.match(why(t), /pixel ratio/, bad);
  }
});

test('a raw ratio or a multiplied cap beside the helper is refused', () => {
  assert.match(why(GOOD + 'const q = devicePixelRatio;\n'), /pixel ratio/);
  assert.match(why(GOOD + 'const q = pixelRatioCap(env) * 2;\n'),
    /pixel ratio/);
});
