// Rendered camera tests: no edge ever shows, and the focus pull blurs
// by depth. They need Chromium and the assets; else they skip.
import { afterAll, describe, expect, it } from 'vitest';
import { rgbBytes } from '../../../src/media';
import type { MarketingStudioRenderer } from '../../../src/renderer';
import { open, skipReason } from '../../rendered-kit';
import { moveEntry } from '../../../src/examples';
import { moveOf } from '../../../src/registry';

const reason = skipReason();
if (reason) console.warn(`camera rendered tests skipped: ${reason}`);
const d = describe.skipIf(reason !== null);

const font = (id: string, lang: string, file: string, scale = 1) =>
  ({ id, lang, weight: 700, file: `assets/fonts/${file}`, scale });

function scene(moves: object[], tracks: object[]): unknown {
  return {
    canvas: { width: 1080, height: 1920, fps: 30, frames: 120 },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: [font('plex', 'en', 'IBMPlexSans-Bold.woff2'),
      font('plex-ar', 'ar', 'IBMPlexSansArabic-Bold.woff2', 1.17)],
    sources: [{ id: 'bright', kind: 'photograph',
      path: 'tests/fixtures/bright.jpg' },
    { id: 'busy', kind: 'photograph', path: 'tests/fixtures/busy.jpg' }],
    tracks, camera: { moves }, cues: [],
  };
}

const move = (kind: string, props: Record<string, unknown>) =>
  ({ ...moveEntry(moveOf(kind)!), from: 0, to: 119,
    props: { ...moveOf(kind)!.meta.example.props, ...props } });

const plate = (depth: number) => ({ id: 'under', depth, clips: [
  { id: 'plate', component: 'picture', from: 0, to: 119,
    props: { source: 'bright', push: 1, scrim: 'none' } }] });

const CORNERS = ['2:2:0:0', '2:2:1078:0', '2:2:0:1918', '2:2:1078:1918'];

async function showsEdge(png: Buffer): Promise<boolean> {
  for (const c of CORNERS) {
    const px = await rgbBytes(png, c);
    let sum = 0;
    for (const v of px) sum += v;
    if (sum / px.length < 12) return true;
  }
  return false;
}

async function edgeFree(moves: object[]): Promise<boolean> {
  const r: MarketingStudioRenderer = await open(scene(moves, [plate(0.7)]));
  const frames = [0, 15, 30, 45, 60, 75, 90, 105, 119];
  for (const png of await r.capture(frames)) {
    if (await showsEdge(png)) return false;
  }
  return true;
}

d('a moved plate never shows its edge', () => {
  const cases: [string, object][] = [
    ['truck right 15', move('shot', { move: 'truck-right', amount: 15,
      nearest: 0.7 })],
    ['pedestal down 10', move('shot', { move: 'pedestal-down',
      amount: 10, nearest: 0.7 })],
    ['roll 2 degrees', move('shot', { move: 'roll-left', amount: 2,
      nearest: 0.7 })],
    ['pull out 12', move('shot', { move: 'pull', amount: 12 })],
    ['parallax', move('parallax', { truck: 80, nearest: 0.7 })],
    ['handheld with a hit', move('handheld', { amplitude: 1, impact: 3,
      impactAt: 0.3, nearest: 0.7 })],
  ];
  for (const [name, m] of cases) {
    it(name, async () => { expect(await edgeFree([m])).toBe(true); },
      120000);
  }
});

d('the check can fail: a plate nearer than declared shows its edge', () => {
  it('truck 15 on a plate of depth 0.3 with nearest left at 1', async () => {
    const r = await open(scene([move('shot', { move: 'truck-right',
      amount: 15, nearest: 1 })], [plate(0.3)]));
    let shown = false;
    for (const png of await r.capture([0, 119])) {
      shown = shown || await showsEdge(png);
    }
    expect(shown).toBe(true);
  }, 120000);
});

/** Variance of the Laplacian of the luma in a crop: sharpness. */
async function sharpness(png: Buffer, crop: string): Promise<number> {
  const [, , w] = crop.split(':').map(Number) as [number, number, number];
  const px = await rgbBytes(png, crop);
  const L = (i: number): number =>
    (px[i * 3] ?? 0) * 0.3 + (px[i * 3 + 1] ?? 0) * 0.59
    + (px[i * 3 + 2] ?? 0) * 0.11;
  const n = px.length / 3;
  const lap: number[] = [];
  for (let i = w + 1; i < n - w - 1; i++) {
    lap.push(4 * L(i) - L(i - 1) - L(i + 1) - L(i - w) - L(i + w));
  }
  const mean = lap.reduce((a, b) => a + b, 0) / lap.length;
  return lap.reduce((a, b) => a + (b - mean) ** 2, 0) / lap.length;
}

d('a focus pull blurs by depth', () => {
  let r: MarketingStudioRenderer | undefined;
  afterAll(async () => { await (r as { close?: () => Promise<void> })
    ?.close?.(); });
  it('each plane is 3 times sharper in focus than out of it',
    async () => {
      r = await open(scene([move('focus-pull', { from: 3, to: 1,
        aperture: 12, pull: 18, hold: 20, nearest: 1, farthest: 3 })],
      [{ id: 'far', depth: 3, clips: [{ id: 'bg', component: 'picture',
        from: 0, to: 119, props: { source: 'busy', push: 1,
          scrim: 'none' } }] },
      { id: 'hero', depth: 1, clips: [{ id: 'card', component: 'overlay',
        from: 0, to: 119, props: { source: 'bright', x: 0.5, y: 0.5,
          width: 0.5 } }] }]));
      const [start, end] = await r.capture([0, 119]) as [Buffer, Buffer];
      const far = '200:400:40:800';
      const hero = '200:400:440:760';
      const s0 = [await sharpness(start, far), await sharpness(start, hero)];
      const s1 = [await sharpness(end, far), await sharpness(end, hero)];
      expect(s0[0] as number).toBeGreaterThan(3 * (s1[0] as number));
      expect(s1[1] as number).toBeGreaterThan(3 * (s0[1] as number));
    }, 120000);
});
