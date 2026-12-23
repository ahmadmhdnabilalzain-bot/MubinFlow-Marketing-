// The three web-orders runtimes carry no three.js shape class at all
// (4sz): no exemption stands in for it. A scene block is handed the
// kit in packages/site-runtime/src/three-kit.ts, not the library.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFixtures } from './lib/ui-bans-fixtures.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const BUNDLES = ['hero', 'ktx2', 'media'].map((n) =>
  `lab/cap/web-orders/${n}/order/build/mf-runtime.js`);
const SHAPES = ['Capsule', 'Dodecahedron', 'Icosahedron', 'Octahedron',
  'Sphere', 'Tetrahedron', 'Torus', 'TorusKnot'];

test('no web-orders runtime holds a shape class or calls one', () => {
  for (const b of BUNDLES) {
    const js = fs.readFileSync(path.join(ROOT, b), 'utf8');
    for (const s of SHAPES) {
      assert.ok(!js.includes(`${s}Geometry`), `${b}: ${s}Geometry`);
    }
    assert.ok(!/new (?:Capsule|Dodecahedron|Icosahedron)Geometry\(/
      .test(js), `${b}: new on a shape class`);
  }
});

test('the three bundles are not exempted from any rule', () => {
  const listed = readFixtures().map((f) => f.path);
  for (const b of BUNDLES) assert.ok(!listed.includes(b), b);
});
