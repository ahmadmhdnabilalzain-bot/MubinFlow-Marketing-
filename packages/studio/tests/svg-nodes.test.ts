// SVG nodes are built in the SVG namespace by the page. The test
// bundles the page with one extra component that returns SVG nodes
// (a probe that is not in the registry) and reads pixels back.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { describe, expect, it } from 'vitest';
import { findChromium } from '../src/browser';
import { pageHtml } from '../src/page';
import { validateComposition } from '../src/validate';
import { rgbBytes } from '../src/media';
import { ROOT, skipReason } from './rendered-kit';
import { composition, prepared } from './helpers';

const reason = skipReason();
const SRC = path.join(ROOT, 'src');

async function probeBundle(): Promise<string> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'svg-probe-'));
  const reg = path.join(dir, 'registry.ts');
  fs.writeFileSync(reg, `
import * as real from ${JSON.stringify(path.join(SRC, 'registry.ts'))};
import { defineComponent } from ${JSON.stringify(path.join(SRC,
    'component.ts'))};
const probe = defineComponent({
  meta: { id: 'svg-probe', family: 'graphics', purpose: '', notFor: '',
    languages: ['en'], example: { from: 0, to: 9, props: {} } },
  props: [],
  render: () => [{ key: 'art', tag: 'svg', style: { position: 'absolute',
    left: 0, top: 0 }, attrs: { width: 1080, height: 1920,
    viewBox: '0 0 1080 1920' }, children: [
    { key: 'd', tag: 'defs', children: [
      { key: 'lg', tag: 'linearGradient', attrs: { id: 'lg', x1: 0, x2: 1,
        y1: 0, y2: 0 }, children: [
        { key: 's0', tag: 'stop', attrs: { offset: 0,
          'stop-color': '#ff0000' } },
        { key: 's1', tag: 'stop', attrs: { offset: 1,
          'stop-color': '#0000ff' } }] },
      { key: 'cp', tag: 'clipPath', attrs: { id: 'cp' }, children: [
        { key: 'cr', tag: 'rect', attrs: { x: 600, y: 100, width: 100,
          height: 100 } }] }] },
    { key: 'r', tag: 'rect', attrs: { x: 0, y: 0, width: 400, height: 200,
      fill: 'url(#lg)' } },
    { key: 'c', tag: 'circle', attrs: { cx: 200, cy: 500, r: 100,
      fill: '#00ff00' } },
    { key: 'p', tag: 'path', attrs: { d: 'M0 700 L400 700 L400 900 Z',
      fill: '#ffffff' } },
    { key: 'l', tag: 'line', attrs: { x1: 0, y1: 1000, x2: 400, y2: 1000,
      stroke: '#ffff00', 'stroke-width': 20 } },
    { key: 'g', tag: 'g', attrs: { 'clip-path': 'url(#cp)' }, children: [
      { key: 'gr', tag: 'rect', attrs: { x: 0, y: 0, width: 1080,
        height: 1920, fill: '#ff00ff' } }] }] }],
});
export const COMPONENTS = { ...real.COMPONENTS, 'svg-probe': probe };
export const JOINS = real.JOINS;
export const MOVES = real.MOVES;
export const FINISHES = real.FINISHES;
export const joinOf = real.joinOf;
export const moveOf = real.moveOf;
export const finishOf = real.finishOf;
export const componentOf = (id) =>
  (Object.hasOwn(COMPONENTS, id) ? COMPONENTS[id] : undefined);
export const COMPONENT_LIST = real.COMPONENT_LIST;
`);
  const r = await build({ entryPoints: [path.join(SRC, 'runtime.ts')],
    bundle: true, format: 'iife', write: false, logLevel: 'silent',
    plugins: [{ name: 'probe', setup: (b) => b.onResolve(
      { filter: /^\.\/registry$/ }, () => ({ path: reg })) }] });
  return r.outputFiles[0]?.text ?? '';
}

describe.skipIf(reason !== null)('SVG nodes, rendered', () => {
  it('draws rect, gradient, circle, path, line and a clip path',
    async () => {
      const v = validateComposition(composition([{ id: 'g',
        component: 'glow', from: 0, to: 9, props: {} }]));
      if (!v.ok) throw new Error('fixture refused');
      const c = { ...v.composition, tracks: [{ id: 't', depth: 1,
        fixed: false, clips: [{ id: 'art', component: 'svg-probe',
          from: 0, to: 9, preroll: 0, props: {} }] }] };
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'svg-page-'));
      fs.writeFileSync(path.join(dir, 'index.html'),
        pageHtml(prepared(c), await probeBundle()));
      const browser = await chromium.launch({
        executablePath: findChromium() as string,
        args: ['--no-sandbox', '--force-color-profile=srgb'] });
      try {
        const page = await browser.newPage({
          viewport: { width: 1080, height: 1920 } });
        await page.goto(`file://${path.join(dir, 'index.html')}`);
        await page.evaluate(() => window.__studio.seek(0));
        const rgb = await rgbBytes(await page.screenshot({ type: 'png' }),
          null);
        const at = (x: number, y: number) => [0, 1, 2].map((k) =>
          rgb[(y * 1080 + x) * 3 + k] as number);
        const [r0, , b0] = at(10, 100);
        const [r1, , b1] = at(390, 100);
        expect(r0).toBeGreaterThan(220);
        expect(b0).toBeLessThan(40);
        expect(b1).toBeGreaterThan(220);
        expect(r1).toBeLessThan(40);
        expect(at(200, 500)).toEqual([0, 255, 0]);
        expect(at(350, 720)).toEqual([255, 255, 255]);
        expect(at(50, 880)).toEqual([0, 0, 0]);
        expect(at(200, 1000)).toEqual([255, 255, 0]);
        expect(at(650, 150)).toEqual([255, 0, 255]);
        expect(at(800, 150)).toEqual([0, 0, 0]);
      } finally {
        await browser.close();
      }
    }, 120_000);
});
