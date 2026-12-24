import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  compare, countBy, scanText, shrink, writeBaseline, readBaseline,
} from './check-ui-bans.mjs';
import { GATES, RULES } from './lib/ui-bans.mjs';

const rules = (file, text) => scanText(file, text).map((f) => f.rule);
const has = (file, text, rule) => assert.ok(
  rules(file, text).includes(rule), `${rule} not found in ${file}`);
const clean = (file, text, rule) => assert.ok(
  !rules(file, text).includes(rule), `${rule} wrongly found`);
const css = (body) => `<style>\n${body}\n</style>`;

test('every gate is a rule with an id, text and enforcement', () => {
  assert.equal(RULES.length, GATES.length);
  for (const r of RULES) {
    assert.ok(r.id && r.text && r.enforced === 'code');
  }
});

test('hand-drawn SVG over 28 px fails; a 24 px icon passes', () => {
  const big = '<svg width="320" height="200" viewBox="0 0 320 200">'
    + '<path d="M0 0"/></svg>';
  const icon = '<svg width="24" height="24" viewBox="0 0 24 24"></svg>';
  has('a.html', big, 'svg-art');
  clean('a.html', icon, 'svg-art');
  has('a.svg', '<svg viewBox="0 0 800 600"><g/></svg>', 'svg-art');
});

test('a black or near-black ground passes: no gate holds it (5bb)', () => {
  for (const v of ['#000', '#000000', 'black', '#050505', '#111', '#08080A']) {
    assert.deepEqual(scanText('a.css', `x{background:${v}}`), [], v);
  }
  assert.deepEqual(scanText('a.css', 'x{color:#fff;background:#000}'), []);
});

test('purple-to-cyan and rainbow gradients fail', () => {
  const pc = 'x{background:linear-gradient(90deg,#8b5cf6,#06b6d4)}';
  has('a.css', pc, 'neon-gradient');
  has('a.css', 'x{background:linear-gradient(#ff0000,#ffff00,#00ff00,'
    + '#00ff66,#0000ff)}', 'neon-gradient');
  has('a.tsx', '<div className="bg-gradient-to-r from-purple-500 '
    + 'to-cyan-400"/>', 'neon-gradient');
  clean('a.css', 'x{background:linear-gradient(#08080A,#12121A)}',
    'neon-gradient');
});

test('neon glows fail; a 4 px state dot passes', () => {
  has('a.css', 'x{box-shadow:0 0 24px rgba(139,92,246,.8)}', 'neon-glow');
  has('a.css', 'x{text-shadow:0 0 18px #00ff66}', 'neon-glow');
  clean('a.css', 'x{box-shadow:0 0 4px rgba(120,220,160,.9)}', 'neon-glow');
  clean('a.css', 'x{box-shadow:0 24px 48px rgba(8,8,10,.08)}', 'neon-glow');
});

test('letter-spacing on Arabic fails in CSS, HTML and Tailwind', () => {
  has('a.css', ':lang(ar){letter-spacing:.05em}', 'arabic-tracking');
  has('a.css', '[dir="rtl"] h1{letter-spacing:0.02em}', 'arabic-tracking');
  has('a.html', '<html lang="ar" dir="rtl"><style>h1{letter-spacing:'
    + '-.02em}</style>', 'arabic-tracking');
  has('a.tsx', '<p className="rtl:tracking-wide">x</p>',
    'arabic-tracking');
  clean('a.css', ':lang(ar){letter-spacing:0}', 'arabic-tracking');
  clean('a.css', 'h1{letter-spacing:-.03em}', 'arabic-tracking');
  clean('a.html', '<html lang="ar"><style>:lang(en) h1{letter-spacing:'
    + '-.02em}</style>', 'arabic-tracking');
});

test('Arabic body under 16 px or line-height under 1.6 fails', () => {
  has('a.css', ':lang(ar) p{font-size:14px}', 'arabic-body');
  has('a.css', ':lang(ar){line-height:1.4}', 'arabic-body');
  has('a.css', '.arabic-copy{font-size:0.9rem}', 'arabic-body');
  clean('a.css', ':lang(ar){font-size:16px;line-height:1.7}', 'arabic-body');
  clean('a.css', ':lang(ar) h1{line-height:1.2;font-size:48px}',
    'arabic-body');
  clean('a.css', 'p{font-size:14px;line-height:1.3}', 'arabic-body');
});

test('banned fonts fail; Roboto passes only with a gov marker', () => {
  has('a.css', "body{font-family:'Roboto',sans-serif}", 'banned-fonts');
  has('a.css', 'body{font-family:Arial,sans-serif}', 'banned-fonts');
  has('a.css', 'p{font-family:"Times New Roman",serif}', 'banned-fonts');
  has('a.html', '<link href="https://fonts.googleapis.com/css2?family='
    + 'Roboto:wght@400">', 'banned-fonts');
  clean('a.css', "body{font-family:'Inter',Arial,sans-serif}",
    'banned-fonts');
  clean('a.css', '/* ui-bans-allow: gov-roboto */\n'
    + 'body{font-family:Roboto,sans-serif}', 'banned-fonts');
});

test('stock-photo hosts and emoji icons fail', () => {
  has('a.html', '<img src="https://images.unsplash.com/photo-1">',
    'stock-photos');
  has('a.css', 'x{background:url(https://picsum.photos/200)}',
    'stock-photos');
  has('a.html', '<button>✨ Create</button>', 'emoji-icons');
  has('a.tsx', '<span>🚀</span>', 'emoji-icons');
  clean('a.html', '<button>Create</button>', 'emoji-icons');
  clean('a.html', '<!-- 🚀 note -->', 'emoji-icons');
});

test('a code-drawn sphere, orb or blob fails (4sz)', () => {
  has('a.js', 'new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), m)',
    'decorative-3d');
  has('a.js', 'const g = new IcosahedronGeometry(1, 12)', 'decorative-3d');
  has('a.js', 'float d = sdSphere(p, 1.0);', 'decorative-3d');
  clean('a.js', 'new THREE.PlaneGeometry(2, 2)', 'decorative-3d');
  clean('a.js', 'class SphereGeometry extends BufferGeometry {}',
    'decorative-3d');
  clean('a.js', '// ui-bans-allow: decorative-3d (data point)\n'
    + 'new SphereGeometry(1)', 'decorative-3d');
});

const GL = 'const r = new THREE.WebGLRenderer();\n';
const GOOD = 'new IntersectionObserver(f);\n'
  + 'r.setPixelRatio(Math.min(window.devicePixelRatio, 2));\n'
  + "matchMedia('(prefers-reduced-motion: reduce)');\n";

test('WebGL needs pause, DPR cap 2 and a reduced-motion fallback', () => {
  const why = (t) => scanText('a.js', t).filter(
    (f) => f.rule === 'webgl-budget').map((f) => f.why).join('|');
  assert.match(why(GL), /paused/);
  assert.match(why(GL), /pixel ratio/);
  assert.match(why(GL), /reduced-motion/);
  assert.equal(why(GL + GOOD), '');
  assert.match(why(GL + GOOD.replace(', 2)', ', 3)')), /pixel ratio/);
  assert.match(why(GL + GOOD.replace('IntersectionObserver',
    'x')), /paused/);
  assert.equal(why('const a = 1;'), '');
});

test('WebGL DPR cap may be a ternary; a probe is not a renderer', () => {
  const why = (t) => scanText('a.js', t).filter(
    (f) => f.rule === 'webgl-budget').map((f) => f.why).join('|');
  const ter = GL + GOOD.replace('Math.min(window.devicePixelRatio, 2)',
    'Math.min(env.dpr, phone ? 1.5 : 2)');
  assert.equal(why(ter), '');
  assert.match(why(GL + GOOD.replace('Math.min(window.devicePixelRatio, 2)',
    'Math.min(env.dpr, phone ? 1.5 : 3)')), /pixel ratio/);
  assert.match(why(GL + GOOD.replace('Math.min(window.devicePixelRatio, 2)',
    'Math.min(env.dpr, phone ? 3 : 2)')), /pixel ratio/);
  const probe = 'const g = !!(c.getContext("webgl2")||c.getContext("webgl"));';
  assert.equal(why(probe), '');
  assert.match(why(probe + GL), /paused/);
  assert.match(why('const x = c.getContext("webgl2");'), /paused/);
});

test('direct image-model calls fail outside the gateway', () => {
  has('a.mjs', "fetch('https://queue.fal.run/fal-ai/flux')",
    'image-gateway');
  has('a.mjs', "const u = 'https://api.openai.com/v1/images/generations'",
    'image-gateway');
  const host = 'generative' + 'language.' + 'googleapis.com';
  has('a.mjs', `const u = 'https://${host}/'\n`
    + "const m = 'gemini-2.5-flash-image'", 'image-gateway');
  clean('a.mjs', "import { generate } from '@mubinflow/media-gen';",
    'image-gateway');
  assert.deepEqual(scanText('packages/media-gen/src/a.ts',
    "fetch('https://queue.fal.run/x')"), []);
});

test('a reviewed exception on the line is honoured', () => {
  const t = 'x{box-shadow:0 0 20px #00ff66} /* ui-bans-allow: neon-glow */';
  clean('a.css', t, 'neon-glow');
});

test('ratchet: a new breach fails, an old one passes', () => {
  const found = countBy(scanText('lab/x/a.css',
    'x{box-shadow:0 0 20px #00ff66}'));
  assert.deepEqual(compare(found, { 'lab/x/a.css': { 'neon-glow': 1 } }),
    { fresh: [], stale: [] });
  const fresh = compare(found, {}).fresh;
  assert.equal(fresh.length, 1);
  assert.equal(fresh[0].rule, 'neon-glow');
  const more = countBy(scanText('lab/x/a.css',
    'x{box-shadow:0 0 20px #00ff66}\ny{box-shadow:0 0 20px #00ff66}'));
  assert.equal(compare(more, found).fresh.length, 1);
});

test('ratchet: the baseline only shrinks', () => {
  const base = { 'a.css': { 'neon-glow': 2 }, 'b.css': { 'svg-art': 1 } };
  const found = { 'a.css': { 'neon-glow': 1 },
    'c.css': { 'neon-glow': 5 } };
  const next = shrink(found, base);
  assert.deepEqual(next, { 'a.css': { 'neon-glow': 1 } });
  assert.equal(compare(found, base).stale.length, 2);
});

test('the baseline round-trips with short lines', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ub-'));
  const file = path.join(dir, 'b.json');
  const flat = { 'lab/very/deep/dir/tree/for/a/file.css': { 'svg-art': 3 } };
  writeBaseline(flat, file);
  assert.deepEqual(readBaseline(file), flat);
  for (const l of fs.readFileSync(file, 'utf8').split('\n')) {
    assert.ok(l.length <= 80);
  }
});

test('a minified page is scanned, not skipped', () => {
  const pad = '<p>x</p>'.repeat(400);
  const mini = `<html><body>${pad}<svg width="400" height="300">`
    + `<g/></svg>${pad}</body></html>`;
  assert.ok(!mini.includes('\n') && mini.length > 2000);
  has('a.html', mini, 'svg-art');
  const css = '.a{color:red}'.repeat(300) + 'x{box-shadow:0 0 20px #00ff66}';
  has('a.css', css, 'neon-glow');
});

test('5bd: lettering drawn by code passes; other svg art still fails', () => {
  const svg = (attrs, body) => `<svg width="480" height="120" ${attrs}>`
    + `${body}</svg>`;
  clean('a.html', svg('data-lettering="Mubin"', '<title>Mubin</title>'
    + '<g><path d="M0 0L9 9"/></g>'), 'svg-art');
  has('a.html', svg('data-lettering=""', '<path d="M0 0"/>'), 'svg-art');
  has('a.html', svg('data-lettering="Mubin"', '<circle r="40"/>'), 'svg-art');
  // a name merely typed in a font is not lettering
  has('a.html', svg('data-lettering="Mubin"', '<text>Mubin</text>'),
    'svg-art');
});
