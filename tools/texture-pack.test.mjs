// LEDGER 4oa: the procedural texture pack. Maps must tile, be
// complete, have the stated sizes, and travel with a licence.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RECIPES } from './lib/texture/recipes.mjs';
import { MAP_NAMES, generate, encodeMaps, normalOf } from
  './lib/texture/maps.mjs';
import { buildMaterial, SIZES, sha, seedOf } from './lib/texture/build.mjs';
import { decodePng, encodePng } from './lib/texture/png.mjs';
import { seamScore, seamOk, SEAM_LIMIT } from './lib/texture/seam.mjs';
import { zipFiles, unzip } from './lib/texture/zip.mjs';
import { LICENCE } from './lib/texture/pack.mjs';
import { PALETTE, oklch } from './lib/texture/colour.mjs';
import { buildTex, renderFrame } from './lib/texture/render.mjs';
import { parseArgs, REFUSED } from './texture-pack.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'tex-test-'));
const SMALL = 128;

test('4oa: at least 30 materials across the families asked for', () => {
  assert.ok(RECIPES.length >= 30, `only ${RECIPES.length}`);
  const fam = new Set(RECIPES.map((r) => r.family));
  for (const f of ['stone', 'marble', 'sand', 'terrazzo', 'metal',
    'fabric', 'wood', 'plaster', 'tile', 'concrete', 'glass',
    'leather']) {
    assert.ok(fam.has(f), `no ${f} material`);
  }
  assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
  for (const r of RECIPES) {
    assert.match(r.id, /^[a-z0-9-]+$/);
    assert.ok(r.name && r.blurb && r.tileM > 0 && r.bump > 0, r.id);
  }
});

test('4oa: the pack sizes are 1K and 2K', () => {
  assert.deepEqual(SIZES, [1024, 2048]);
  assert.deepEqual(parseArgs([]).sizes, [1024, 2048]);
  assert.throws(() => parseArgs(['--sizes', '1000']), /power of two/);
});

// Build every material small, once, and keep the rows.
const small = new Map();
async function built(r) {
  if (!small.has(r.id)) {
    const outDir = tmp();
    const row = await buildMaterial(r, { outDir, sizes: [SMALL] });
    small.set(r.id, { row, outDir });
  }
  return small.get(r.id);
}

test('4oa: every material has all six maps, the right size and depth',
  async () => {
    const want = { albedo: [3, 8], normal: [3, 8], roughness: [1, 8],
      metalness: [1, 8], ao: [1, 8], height: [1, 16] };
    assert.deepEqual([...MAP_NAMES].sort(), Object.keys(want).sort());
    for (const r of RECIPES) {
      const { outDir } = await built(r);
      for (const name of MAP_NAMES) {
        const file = path.join(outDir, r.id, `${SMALL / 1024}k`,
          `${r.id}_${name}_${SMALL / 1024}k.png`);
        const png = decodePng(fs.readFileSync(file));
        assert.equal(png.width, SMALL, `${r.id} ${name} width`);
        assert.equal(png.height, SMALL, `${r.id} ${name} height`);
        assert.equal(png.channels, want[name][0], `${r.id} ${name} ch`);
        assert.equal(png.bits, want[name][1], `${r.id} ${name} bits`);
        assert.equal(png.data.length, SMALL * SMALL * png.channels
          * (png.bits / 8), `${r.id} ${name} pixel count`);
      }
    }
  });

test('4oa: every material tiles (edge seam check) in every map',
  async () => {
    for (const r of RECIPES) {
      const { row } = await built(r);
      const s = Object.values(row.sizes)[0];
      for (const [name, ratio] of Object.entries(s.seam)) {
        assert.ok(ratio <= SEAM_LIMIT, `${r.id} ${name} seam ${ratio}`);
      }
      assert.ok(s.seamOk, `${r.id} not tileable`);
    }
  });

test('4oa: the seam check fails on a map that does not tile', () => {
  const N = 128;
  const make = (freq) => {
    const d = new Uint8Array(N * N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        d[y * N + x] = Math.round(127 + 120
          * Math.sin((x / N) * Math.PI * 2 * freq));
      }
    }
    return d;
  };
  assert.ok(seamOk(seamScore(make(5), N, N, 1)), 'whole cycles tile');
  assert.ok(!seamOk(seamScore(make(5.25), N, N, 1)), "quarter cycle must fail");
});

test('4oa: every recipe is exactly periodic in u and in v', () => {
  const FIELDS = ['h', 'r', 'g', 'b', 'rough', 'metal', 'ao'];
  const pick = (seed) => () => (seed = (seed * 48271) % 2147483647)
    / 2147483647;
  for (const r of RECIPES) {
    const rnd = pick(7 + RECIPES.indexOf(r));
    const sample = r.init(seedOf(r.id));
    const a = { ao: 1 };
    const b = { ao: 1 };
    let bad = 0;
    for (let i = 0; i < 300; i++) {
      const u = rnd();
      const v = rnd();
      for (const [du, dv] of [[1, 0], [0, 1], [1, 2]]) {
        a.ao = b.ao = 1;
        sample(u, v, a);
        sample(u + du, v + dv, b);
        if (FIELDS.some((k) => Math.abs(a[k] - b[k]) > 1e-6)) bad++;
      }
    }
    assert.ok(bad <= 2, `${r.id}: ${bad} of 900 samples differ across a tile`);
  }
});

test('4oa: a material made with a broken wrap is caught', () => {
  const bad = { ...RECIPES[0], init: () => (u, v, o) => {
    o.h = u * 0.9 + 0.05; // a ramp: left and right edges differ
    o.r = o.g = o.b = u;
  } };
  const m = encodeMaps(generate(bad, 64, 1), 0.02);
  assert.ok(!seamOk(seamScore(m.height.data, 64, 64, 1, 65535)));
});

test('4oa: the same seed gives the same bytes', async () => {
  const r = RECIPES.find((x) => x.id === 'terrazzo-ink');
  const a = encodeMaps(generate(r, 64, seedOf(r.id)), r.bump);
  const b = encodeMaps(generate(r, 64, seedOf(r.id)), r.bump);
  for (const name of MAP_NAMES) {
    assert.equal(sha(Buffer.from(a[name].data.buffer)),
      sha(Buffer.from(b[name].data.buffer)), name);
  }
  const c = encodeMaps(generate(r, 64, 12345), r.bump);
  assert.notEqual(sha(Buffer.from(a.albedo.data.buffer)),
    sha(Buffer.from(c.albedo.data.buffer)));
});

test('4oa: normals are unit length and flat height is flat', () => {
  const n = 32;
  const flat = normalOf(new Float32Array(n * n).fill(0.5), n, 0.05);
  assert.ok(Math.abs(flat[0]) + Math.abs(flat[1]) === 0 && flat[2] === 1);
  const h = Float32Array.from({ length: n * n }, (_, i) =>
    0.5 + 0.4 * Math.sin(((i % n) / n) * Math.PI * 2));
  const nr = normalOf(h, n, 0.05);
  for (let i = 0; i < n * n; i++) {
    const len = Math.hypot(nr[i * 3], nr[i * 3 + 1], nr[i * 3 + 2]);
    assert.ok(Math.abs(len - 1) < 1e-5);
  }
});

test('4oa: png and zip round trip', () => {
  const px = Uint16Array.from({ length: 16 }, (_, i) => i * 4000);
  const back = decodePng(encodePng(px, 4, 4, 1, 16));
  assert.equal(back.data.readUInt16BE(2 * 5), 5 * 4000);
  const zip = zipFiles([
    { name: 'a/x.bin', data: Buffer.from([1, 2, 3]), store: true },
    { name: 'a/t.txt', data: Buffer.from('hello hello hello') },
  ]);
  const files = unzip(zip);
  assert.deepEqual(files.map((f) => f.name), ['a/x.bin', 'a/t.txt']);
  assert.equal(files[1].data.toString(), 'hello hello hello');
});

test('4oa: a real 1K and 2K build packs a zip with licence and README',
  async () => {
    const r = RECIPES.find((x) => x.id === 'limestone-honed');
    const outDir = tmp();
    const row = await buildMaterial(r, { outDir, sizes: SIZES });
    assert.deepEqual(Object.keys(row.sizes).sort(), ['1k', '2k']);
    for (const [tag, px] of [['1k', 1024], ['2k', 2048]]) {
      const zipPath = path.join(outDir, r.id, `${r.id}-${tag}.zip`);
      const zbuf = fs.readFileSync(zipPath);
      assert.equal(sha(zbuf), row.sizes[tag].zip.sha256);
      const names = unzip(zbuf).map((f) => f.name.split('/')[1]);
      for (const m of MAP_NAMES) {
        assert.ok(names.includes(`${r.id}_${m}_${tag}.png`), `${tag} ${m}`);
      }
      assert.ok(names.includes('LICENCE.txt') && names.includes('README.md'));
      const albedo = unzip(zbuf).find((f) => f.name.includes('albedo'));
      const dec = decodePng(albedo.data);
      assert.equal(dec.width, px);
      assert.equal(dec.height, px);
      assert.equal(dec.data.length, px * px * 3);
      for (const m of row.sizes[tag].maps) {
        const file = fs.readFileSync(path.join(outDir, m.path));
        assert.equal(sha(file), m.sha256, m.path);
      }
    }
    // The 1K set is the 2K set shrunk, not a crop or a different map.
    const grab = (tag) => unzip(fs.readFileSync(path.join(outDir, r.id,
      `${r.id}-${tag}.zip`))).find((f) => f.name.includes('albedo'));
    const big = decodePng(grab('2k').data);
    const sm = decodePng(grab('1k').data);
    let diff = 0;
    for (let y = 0; y < 1024; y += 4) {
      for (let x = 0; x < 1024; x += 4) {
        for (let c = 0; c < 3; c++) {
          const at = (xx, yy) => big.data[(yy * 2048 + xx) * 3 + c];
          const avg = (at(2 * x, 2 * y) + at(2 * x + 1, 2 * y)
            + at(2 * x, 2 * y + 1) + at(2 * x + 1, 2 * y + 1)) / 4;
          diff += Math.abs(avg - sm.data[(y * 1024 + x) * 3 + c]);
        }
      }
    }
    assert.ok(diff / (256 * 256 * 3) < 4, `1K is not the 2K shrunk: ${diff}`);
  });

test('4oa: licence is ours, CC0 style, and makes no compliance claim',
  () => {
    assert.match(LICENCE, /CC0 1\.0/);
    assert.match(LICENCE, /no\s+photograph/i);
    assert.doesNotMatch(LICENCE, /certif|complian|regulator|approved/i);
  });

test('4oa: the palette matches the site tokens', () => {
  const css = fs.readFileSync(path.join(ROOT,
    'site-v2/src/css/tokens.css'), 'utf8');
  for (const [name, key] of [['ink', 'ink'], ['paper', 'paper'],
    ['mark', 'mark'], ['ink-2', 'ink2']]) {
    const m = css.match(new RegExp(`--${name}: oklch\\(([^)]+)\\)`));
    assert.ok(m, `token ${name}`);
    const [L, C, H] = m[1].split(/\s+/).map(Number);
    assert.deepEqual(PALETTE[key], oklch(L, C, H), name);
  }
});

test('4oa: the preview renders, moves with the light, and loops', () => {
  const r = RECIPES.find((x) => x.id === 'copper-hammered');
  const n = 64;
  const f = generate(r, n, 3);
  const m = encodeMaps(f, r.bump);
  const tex = buildTex(f, m.nrm, m.ao32, n);
  const S = 48;
  const frame = (p) => {
    const img = new Uint8Array(2 * S * S * 3);
    renderFrame(tex, S, p, img);
    return img;
  };
  const a = frame(0);
  const b = frame(0.5);
  const c = frame(1);
  const diff = (x, y) => x.reduce((t, v, i) => t + Math.abs(v - y[i]), 0);
  assert.ok(new Set(a).size > 40, 'picture is not flat');
  assert.ok(diff(a, b) > 20000, 'light moves');
  assert.ok(diff(a, c) < 2 * a.length / 10, 'frame 1 returns to frame 0');
});

test('review-texture: a job count that is no count is refused', () => {
  for (const bad of ['0', 'x', '1.5']) {
    assert.throws(() => parseArgs(['--jobs', bad]), /--jobs/, bad);
  }
});

test('5bc: no procedural texture pack is made from the command line', () => {
  const tool = path.join(ROOT, 'tools', 'texture-pack.mjs');
  const r = spawnSync(process.execPath, [tool, '--out', tmp()],
    { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /refused: it draws textures in code/);
  assert.equal(REFUSED.startsWith('texture pack refused'), true);
});
