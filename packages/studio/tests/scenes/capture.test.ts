// Capture: the same frame twice, blur against none, jumps.
import { describe, expect, it } from 'vitest';
import { captureFrames, type CaptureSpec } from '../../src/scenes/capture';
import { edgeRamp } from '../../src/scenes/diff';
import { openSession } from '../../src/scenes/session';
import { DEFAULT_LIMITS } from '../../src/scenes/limits';
import { renderScene } from '../../src/scenes';
import { rgbBytes } from '../../src/media';
import { BAR, page, scene, skipReason, tmp } from './helpers';

const reason = skipReason();
const d = describe.skipIf(reason !== null);

const spec = (samples: number): CaptureSpec => ({ fps: 30, samples,
  shutter: 1, size: null, seconds: 1, deadline: Date.now() + 600000 });

const open = (html: string, workers = 2) => openSession({
  folder: scene({ 'index.html': html }), scale: 1, workers,
  limits: DEFAULT_LIMITS });

d('the same frame twice is identical, on any page', () => {
  it('frame 12 captured twice, in another order, on two pages', async () => {
    const s = await open(BAR);
    try {
      const a = await captureFrames(s, [12, 3, 12], spec(1));
      const b = await captureFrames(s, [3, 12], spec(1));
      expect(a[0]?.equals(a[2] as Buffer)).toBe(true);
      expect(a[0]?.equals(b[1] as Buffer)).toBe(true);
      expect(a[1]?.equals(b[0] as Buffer)).toBe(true);
      expect(a[0]?.equals(a[1] as Buffer)).toBe(false);
    } finally { await s.close(); }
  }, 90000);
});

d('a moving edge is longer with blur than without', () => {
  it('the ramp of grey across the edge grows with sub-frames', async () => {
    const s = await open(BAR);
    try {
      const ramp = async (n: number): Promise<number> => {
        const [png] = await captureFrames(s, [10], spec(n));
        const rgb = await rgbBytes(png as Buffer, null);
        const gray = new Uint8Array(320 * 180);
        for (let i = 0; i < gray.length; i++) gray[i] = rgb[i * 3] ?? 0;
        return edgeRamp(gray, 320, 90);
      };
      const sharp = await ramp(1);
      const soft = await ramp(4);
      expect(sharp).toBeLessThanOrEqual(2);
      expect(soft).toBeGreaterThan(sharp + 6);
    } finally { await s.close(); }
  }, 90000);
});

d('a single-frame jump is found with its time', () => {
  const flash = page('const s=document.getElementById("s");window.seek=t=>'
    + '{s.style.background=(t>0.49&&t<0.52)?"#fff":"#222"}');
  it('flags the odd frame, and none in a smooth scene', async () => {
    const r = await renderScene({ folder: scene({ 'index.html': flash }),
      mode: 'draft', out: tmp(), workers: 2 });
    expect(r.measures?.jumps?.map((j) => j.frame)).toEqual([15]);
    expect(r.measures?.jumps?.[0]?.seconds).toBeCloseTo(0.5, 5);
    const ok = await renderScene({ folder: scene({ 'index.html': BAR }),
      mode: 'draft', out: tmp(), workers: 2 });
    expect(ok.measures?.jumps).toEqual([]);
  }, 120000);

  it('a hard cut is one step, not a jump', async () => {
    const cut = page('const s=document.getElementById("s");window.seek=t=>'
      + '{s.style.background=t<0.5?"#222":"#fff"}');
    const r = await renderScene({ folder: scene({ 'index.html': cut }),
      mode: 'draft', out: tmp(), workers: 2 });
    expect(r.measures?.jumps).toEqual([]);
  }, 90000);
});
