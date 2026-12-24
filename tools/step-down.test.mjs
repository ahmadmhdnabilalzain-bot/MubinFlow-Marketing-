// Rule 5ai: when the device gives under 30, an effect draws less, or it
// is named with its reason in docs/frame-rate-step-down.md.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const root = new URL('..', import.meta.url).pathname;
const { build } = createRequire(`${root}packages/layer-stack/package.json`)(
  'esbuild');
const DOC = `${root}docs/frame-rate-step-down.md`;
const walk = (dir) => fs.readdirSync(root + dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`)
    : /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name)
      ? [`${dir}/${e.name}`] : []));

test('every governed effect steps down or is listed', () => {
  const files = ['tools/lib/web-runtime', ...fs.readdirSync(`${root}packages`)
    .map((p) => `packages/${p}/src`)
    .filter((d) => fs.existsSync(root + d))].flatMap(walk);
  const fixed = files.filter((f) => {
    const s = fs.readFileSync(root + f, 'utf8');
    return s.includes('nextFrame(') && !/\b(ratio|share)\(|onStep\(/.test(s);
  });
  const doc = fs.readFileSync(DOC, 'utf8');
  const named = [...doc.matchAll(/^- `([^`]+)`/gm)].map((m) => m[1]);
  assert.deepEqual([...named].sort(), fixed.sort());
});

const ENTRY = `
import { mountStack } from './packages/layer-stack/src/mount.ts';
import { mountCloth } from './packages/cloth-layer/src/mount.ts';
import * as gov from './tools/lib/governor.mjs';
window.T = { mountStack, mountCloth, gov };`;

test('planted: a slow device makes the stack and the cloth draw less',
  async () => {
    const js = (await build({ stdin: { contents: ENTRY, resolveDir: root,
      loader: 'ts' }, bundle: true, write: false, format: 'iife',
    platform: 'browser', logLevel: 'silent' })).outputFiles[0].text;
    const browser = await chromium.launch({ args: ['--use-gl=angle',
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    try {
      const page = await browser.newPage();
      await page.setContent('<canvas id=s></canvas><canvas id=c></canvas>');
      await page.addScriptTag({ content: js });
      const got = await page.evaluate(async () => {
        const { mountStack, mountCloth, gov } = window.T;
        const s = document.getElementById('s');
        const c = document.getElementById('c');
        const stack = mountStack(s, { width: 200, height: 100, layers: [
          { id: 'a', source: { kind: 'solid', colour: '#204060' } }] });
        const sheet = [];
        const ctx = c.getContext('2d');
        const was = ctx.drawImage.bind(ctx);
        ctx.drawImage = (...a) => { sheet.push(a[0].width); was(...a); };
        const cloth = mountCloth(c, { width: 4, height: 4,
          data: new Float32Array(64).fill(1) }, { reducedMotion: false,
          cloth: { cols: 4, rows: 4, width: 100, height: 60, pins: 'top' } });
        const before = { stack: s.width, sheet: sheet.length };
        await new Promise((done) => {
          let n = 0;
          const slow = () => {
            const t = performance.now();
            while (performance.now() - t < 50);
            if (++n < 60) gov.nextFrame(slow); else done();
          };
          gov.nextFrame(slow);
        });
        await new Promise((r) => setTimeout(r, 300));
        const out = { mode: stack.mode, share: gov.share(), before,
          stack: s.width, cloth: sheet.at(-1), full: c.width };
        cloth.stop(); stack.dispose();
        return out;
      });
      assert.equal(got.mode, 'webgl');
      assert.ok(got.share < 1, 'the governor stepped down');
      assert.ok(got.stack < got.before.stack, `stack ${got.stack}`);
      assert.ok(got.cloth < got.full, `cloth ${got.cloth} of ${got.full}`);
    } finally { await browser.close(); }
  });
