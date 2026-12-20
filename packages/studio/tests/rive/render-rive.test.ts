// Plays real Rive files in Chromium. Skips when there is no Chromium
// or no Rive runtime (RIVE_RUNTIME_DIR, or the installed package).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { findChromium } from '../../src/browser';
import { renderRive } from '../../src/rive/render-rive';
import { findRiveRuntime } from '../../src/rive/runtime';

const FIX = path.join(import.meta.dirname, 'fixtures');
const run = findChromium() && findRiveRuntime() ? describe : describe.skip;
const tmp = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'rive-'));
const bytes = (fs0: string[]): Buffer[] => fs0.map((f) => fs.readFileSync(f));

run('a Rive file played to frames', () => {
  const file = path.join(FIX, 'look.riv');
  const base = { file, width: 96, height: 96, frames: 4 };

  it('writes an alpha PNG sequence', async () => {
    const r = await renderRive({ ...base, outDir: tmp() });
    expect(r.frames).toHaveLength(4);
    for (const f of r.frames) {
      const b = fs.readFileSync(f);
      expect(b.subarray(1, 4).toString()).toBe('PNG');
      expect(b.readUInt32BE(16)).toBe(96);
      expect(b[25]).toBe(6); // RGBA colour type: the file carries alpha
    }
    for (const n of r.visiblePixels) {
      expect(n).toBeGreaterThan(0);
      expect(n).toBeLessThan(96 * 96); // some pixels stay transparent
    }
  });

  it('sets an input by name: two states give two pictures', async () => {
    const a = await renderRive({ ...base, outDir: tmp(),
      inputs: { isHappy: true }, frames: 20 });
    const b = await renderRive({ ...base, outDir: tmp(),
      inputs: { isSad: true }, frames: 20 });
    expect(a.inputs).toEqual([{ name: 'isHappy', kind: 'boolean',
      value: true }]);
    const last = (r: typeof a): Buffer => bytes(r.frames).at(-1) as Buffer;
    expect(last(a).equals(last(b))).toBe(false);
  });

  it('is the same every run', async () => {
    const o = { ...base, inputs: { isSad: true } };
    const a = await renderRive({ ...o, outDir: tmp() });
    const b = await renderRive({ ...o, outDir: tmp() });
    expect(bytes(a.frames).map((x) => x.toString('base64')))
      .toEqual(bytes(b.frames).map((x) => x.toString('base64')));
  });

  it('refuses an unknown input in words and writes nothing', async () => {
    const out = path.join(tmp(), 'never');
    const bad = { ...base, outDir: out, inputs: { isAngry: true } };
    await expect(renderRive(bad))
      .rejects.toThrow('has no input named "isAngry". Its inputs are: '
        + 'isHappy (boolean), isSad (boolean).');
    expect(fs.existsSync(out)).toBe(false);
  });

  it('plays a number input and fires a trigger', async () => {
    const rating = await renderRive({ ...base, outDir: tmp(), frames: 2,
      file: path.join(FIX, 'rating_animation.riv'), inputs: { rating: 3 } });
    expect(rating.inputs[0]?.kind).toBe('number');
    const sw = await renderRive({ ...base, outDir: tmp(), frames: 2,
      file: path.join(FIX, 'switch_event.riv'),
      inputs: { Click: true, Hover: true } });
    expect(sw.inputs.map((i) => i.kind)).toEqual(['trigger', 'boolean']);
  });
});
