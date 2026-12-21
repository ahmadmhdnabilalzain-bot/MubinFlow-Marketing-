// The webgl-budget gate may follow the shared pixel ratio helper only when
// the parsed file proves it; each planted fault still draws the finding.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { scanText } from './check-ui-bans.mjs';
import { capsByHelper, helperMax } from './lib/ui-bans-helper-cap.mjs';

const REL = 'packages/site-runtime/src/shaders/x.ts';
const IMPORT = 'import { pixelRatioCap } from "../capabilities";\n';
const SINK = 'r.setPixelRatio(pixelRatioCap(env));\n';
const WATCH = 'let seen = true;\n'
  + 'const io = new IntersectionObserver((es) => {\n'
  + '  seen = es[0].isIntersecting; });\n'
  + 'io.observe(host);\n'
  + 'function draw() { if (seen) requestAnimationFrame(draw); }\n'
  + 'draw();\n';
const MOTION = "matchMedia('(prefers-reduced-motion: reduce)');\n";
const GL = 'const r = new THREE.WebGLRenderer();\n';
const GOOD = IMPORT + GL + SINK + WATCH + MOTION;
const why = (text, rel = REL) => scanText(rel, text)
  .filter((f) => f.rule === 'webgl-budget').map((f) => f.why).join('|');
const sink = (code) => GOOD.replace(SINK, code + '\n');
const watch = (code) => GOOD.replace(WATCH, code + '\n');
const refused = (rows) => {
  const passed = rows.filter((t) => !/pixel ratio/.test(why(t)));
  assert.deepEqual(passed, []);
};

test('a proven cap and a proven pause are accepted', () => {
  assert.equal(why(GOOD), '');
  for (const code of [
    'const k = pixelRatioCap(env);\nr.setPixelRatio(k);',
    'r.setPixelRatio(Math.min(pixelRatioCap(env), 1.5));',
    'const o = { pixelRatio: pixelRatioCap(env) };',
    'const k = pixelRatioCap(env);\n'
      + 'const w = Math.max(1, Math.round(canvas.clientWidth * k));\n'
      + 'canvas.width = w;',
  ]) assert.equal(why(sink(code)), '', code);
});

test('a helper result that reaches no renderer is refused', () => {
  refused([
    sink('pixelRatioCap(env); r.setPixelRatio(3);'),
    sink('pixelRatioCap(env);'),
    sink(SINK + 'const s = new THREE.WebGLRenderer();\ns.setPixelRatio(4);'),
    sink('r.setPixelRatio(...[pixelRatioCap(env), 3].slice(1));'),
    sink(SINK + 'r["setPixelRatio"](3);'),
    sink(SINK + 'const f = r.setPixelRatio.bind(r); f(3);'),
  ]);
});

test('a multiplied cap is refused wherever the factor sits', () => {
  const k = 'const c = pixelRatioCap(env);\n';
  refused([
    sink(k + 'r.setPixelRatio(c * 2);'),
    sink('r.setPixelRatio(2 * pixelRatioCap(env));'),
    sink('r.setPixelRatio(pixelRatioCap(get()) * 3);'),
    sink('let c = pixelRatioCap(env); c *= 2; r.setPixelRatio(c);'),
    sink(k + 'canvas.width = canvas.clientWidth * c * 2;'),
    sink(k + 'const d = c * 2;\ncanvas.width = canvas.clientWidth * d;'),
    sink(SINK + 'canvas.width = canvas.clientWidth * 4;'),
    sink(SINK + 'r.setSize(box.width * 3, box.height * 3);'),
    sink(SINK + 'canvas.setAttribute("width", canvas.clientWidth * 4);'),
    sink(SINK + '[canvas.width, canvas.height] = [4000 * 3, 3000 * 3];'),
    sink(SINK + 'Object.assign(canvas, { width: canvas.clientWidth * 4 });'),
  ]);
});

test('a ratio read another way is refused', () => {
  refused([
    sink(SINK + 'const { dpr } = env; r.setPixelRatio(dpr);'),
    sink(SINK + 'r.setPixelRatio(env["devicePixelRatio"]);'),
    sink(SINK + 'const a = "image/*"; r.setPixelRatio(devicePixelRatio);'
      + ' /* x */'),
    sink(SINK + "const u = '//cdn'; r.setPixelRatio(devicePixelRatio);"),
  ]);
});

test('a call only in a string or a never-called function is refused', () => {
  refused([
    sink('const s = "r.setPixelRatio(pixelRatioCap(env))";'),
    sink('function dead() { r.setPixelRatio(pixelRatioCap(env)); }'),
    sink('const dead = () => { r.setPixelRatio(pixelRatioCap(env)); };'),
    sink('function a() { b(); }\nfunction b() { a();\n' + SINK + '}'),
  ]);
});

test('a pause that is not proven is refused', () => {
  const obs = 'new IntersectionObserver((es) => {\n'
    + '  seen = es[0].isIntersecting; })';
  refused([
    watch(''),
    watch('const s = "new IntersectionObserver(f).observe(h)";'),
    watch(`function dead() { let seen; ${obs}.observe(host); }`),
    watch(WATCH.replace('io.observe(host);\n', '')),
    watch(WATCH.replace('seen = es[0].isIntersecting;', 'log(es);')),
    watch(WATCH.replace('if (seen) ', '')),
    watch(WATCH.replace('es[0].isIntersecting;',
      'es[0].isIntersecting || true;')),
    watch(WATCH.replace('if (seen) ', 'if (seen || true) ')),
    watch("document.addEventListener('visibilitychange', f);"),
    watch('// new IntersectionObserver(f).observe(h);'),
  ]);
});

test('another helper, a shadow or a bad file is refused', () => {
  refused([
    GOOD.replace(IMPORT, 'const pixelRatioCap = (e) => 4;\n'),
    GOOD.replace('../capabilities', './capabilities'),
    GOOD.replace('{ pixelRatioCap }', 'type { pixelRatioCap }'),
    GOOD + 'function f(pixelRatioCap) { r.setPixelRatio(pixelRatioCap(1)); }'
      + '\nf((e) => 9);\n',
    GOOD + 'const Math = { min: () => 9 };\n'
      + 'r.setPixelRatio(Math.min(pixelRatioCap(env), 2));\n',
    GOOD + 'const = ;\n',
  ]);
  assert.match(why(GOOD, 'packages/other/src/x.ts'), /pixel ratio/);
});

test('a helper above 2, or no parser, is refused', () => {
  const helper = (max) => 'export function pixelRatioCap(env: Env) {\n'
    + `  return Math.min(env.dpr, phone ? 1.5 : ${max});\n}\n`;
  const file = { rel: REL, text: GOOD };
  assert.equal(capsByHelper(file, { helper: () => helper(2) }), true);
  assert.equal(capsByHelper(file, { helper: () => helper(3) }), false);
  assert.equal(helperMax(helper(3)), 3);
  assert.equal(helperMax('export function pixelRatioCap() {\n'
    + '  return window.devicePixelRatio;\n}\n'), Infinity);
  assert.equal(capsByHelper(file, { parse: null }), false);
});

// A module that awaits at its top level upsets every importer that hooks
// the TypeScript loader afterwards (seen in judge-standards).
test('the scanner still loads synchronously', () => {
  createRequire(import.meta.url)('./check-ui-bans.mjs');
});
