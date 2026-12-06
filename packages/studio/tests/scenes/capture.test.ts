// Capture: the same frame twice, blur against none, jumps.
import { describe, expect, it } from 'vitest';
import { captureFrames, samplesAsked, type CaptureSpec }
  from '../../src/scenes/capture';
import { edgeRamp } from '../../src/scenes/diff';
import { openSession } from '../../src/scenes/session';
import { DEFAULT_LIMITS } from '../../src/scenes/limits';
import { renderScene } from '../../src/scenes';
import { rgbBytes } from '../../src/media';
import { BAR, page, scene, skipReason, tmp } from './helpers';

const reason = skipReason();
const d = describe.skipIf(reason !== null);

const spec = (samples: number | 'auto', max = 24): CaptureSpec => ({
  fps: 30, samples, maxSamples: max, shutter: 1, seconds: 1,
  deadline: Date.now() + 600000 });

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

d('auto sub-frames follow the motion', () => {
  it('asks for more samples as the steps grow, never above the limit', () => {
    expect(samplesAsked(0.002, 4, 24)).toBe(4);
    expect(samplesAsked(0.006, 4, 24)).toBe(7);
    expect(samplesAsked(0.5, 4, 24)).toBe(24);
  });

  it('a fast edge has no visible steps with auto, but with four', async () => {
    const fast = page('const s=document.getElementById("s");const b='
      + 'document.createElement("div");b.style.cssText="position:absolute;'
      + 'top:0;width:40px;height:180px;background:#fff";s.appendChild(b);'
      + 'window.seek=t=>{b.style.left=(20+1200*t)+"px"}');
    const s = await open(fast);
    try {
      const jump = async (n: number | 'auto'): Promise<number> => {
        const [png] = await captureFrames(s, [5], spec(n));
        const rgb = await rgbBytes(png as Buffer, null);
        let worst = 0;
        for (let x = 1; x < 320; x++) {
          const i = (90 * 320 + x) * 3;
          worst = Math.max(worst, Math.abs((rgb[i] ?? 0) - (rgb[i - 3] ?? 0)));
        }
        return worst;
      };
      const four = await jump(4);
      const auto = await jump('auto');
      expect(four).toBeGreaterThan(50);
      expect(auto).toBeLessThan(30);
    } finally { await s.close(); }
  }, 90000);

  it('seek is told the frame, the sub-frame and the frame time', async () => {
    const meta = page('const s=document.getElementById("s");window.seek='
      + '(t,m)=>{const n=m?m.sub:-1;s.style.background=n===2?"#fff":"#000";'
      + 'window.last=m}');
    const s = await open(meta, 1);
    try {
      const p = s.pages[0] as (typeof s.pages)[0];
      await s.seek(p, 0.4, { frame: 12, frameTime: 0.4, sub: 2, subs: 4,
        fps: 30 });
      expect(await p.page.evaluate(() => (window as unknown as { last:
        { frame: number; subs: number } }).last)).toMatchObject({
        frame: 12, subs: 4 });
    } finally { await s.close(); }
  }, 60000);
});
