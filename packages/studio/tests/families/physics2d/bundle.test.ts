// The page bundle is an IIFE: a module with a top-level await cannot
// be part of it, and one such module stops every render.
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '../../..');

describe('physics2d in the studio page bundle', () => {
  it('builds as an IIFE (no top-level await)', async () => {
    const r = await build({ stdin: { contents:
      "import './src/families/physics2d';", resolveDir: root,
    loader: 'ts' }, bundle: true, format: 'iife', write: false,
    target: 'es2022', logLevel: 'silent' });
    expect(r.outputFiles[0]!.text.length).toBeGreaterThan(1000);
  });

  it('refuses a bake asked for before the solver has started', async () => {
    const { vi } = await import('vitest');
    vi.resetModules();
    const m = await import('../../../src/families/physics2d/bake');
    const cfg = { seed: 1, count: 1, width: 100, left: 10, right: 90,
      height: 100, frames: 2, fps: 30, gravity: 18, bounce: 0.1,
      palette: ['#fff'] };
    let early: unknown;
    try { m.bake(cfg); } catch (e) { early = e; }
    await m.engineReady;
    expect(String(early)).toMatch(/still starting/);
    expect(m.bake(cfg).poses.length).toBe(2);
  });
});
