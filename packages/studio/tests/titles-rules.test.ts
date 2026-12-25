// The owner's motion-graphics rules (5ax): each test fails when its
// rule is broken.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveType } from '../three-d/src/model-type';
import { heroJob, heroLines } from '../src/titles/hero';
import { FONT_DIR, LETTER_STYLES } from '../src/titles/letters';
import { LENGTHS, PIECES, planOf } from '../src/titles/order';
import { pageFor } from '../src/titles/page';
import {
  FPS, SHAPES, SHUTTER, sizeOf, WHITE_MAX, arrival, clampColour, driftScale,
  filmWhite, isFast, rgbOf, safeRect, trackingFor, type Shape,
} from '../src/titles/rules';

const order = (over: object = {}) => ({ piece: 'hero', words: 'SAHEL COAST',
  brand: { primary: '#1B6FA8', accent: '#FFFFFF' }, style: 'trajan',
  shape: '16:9', ...over });

describe('drift', () => {
  it('is never still: every frame is larger than the last', () => {
    for (const piece of PIECES) {
      const n = LENGTHS[piece] * FPS;
      for (let f = 1; f < n; f++) {
        expect(driftScale(f, n)).toBeGreaterThan(driftScale(f - 1, n));
      }
      expect(driftScale(0, n)).toBe(1);
      expect(driftScale(n - 1, n)).toBeCloseTo(1.05, 6);
    }
  });
});

describe('arrival on a hit', () => {
  it('takes 3 to 5 frames and is complete on the hit', () => {
    const moving = Array.from({ length: 40 }, (_, f) => f)
      .filter((f) => arrival(f, 20) > 0 && arrival(f - 1, 20) < 1);
    expect(moving.length).toBeGreaterThanOrEqual(3);
    expect(moving.length).toBeLessThanOrEqual(5);
    expect(arrival(20, 20)).toBe(1);
    expect(arrival(19, 20)).toBeLessThan(1);
  });
  it('is drawn with a 180-degree shutter', () => {
    expect(SHUTTER).toBe(0.5);
    expect(isFast(19, [20])).toBe(true);
    expect(isFast(21, [20])).toBe(false);
    expect(heroJob(planOf(order({ hits: [1] }))).job.frames[23]!.fast)
      .toBe(true);
  });
  it('lands on the ordered times, and a late hit is refused', () => {
    expect(planOf(order({ sub: 'x', hits: [1, 2] })).hitFrames)
      .toEqual([24, 48]);
    expect(() => planOf(order({ hits: [9] }))).toThrow(/outside/);
  });
});

describe('frame rate and sizes', () => {
  it('is 24 frames a second, no more than 1920 on the long side', () => {
    expect(FPS).toBe(24);
    expect(planOf(order()).frames).toBe(Math.round(3.5 * 24));
    for (const [w, h] of Object.values(SHAPES)) {
      expect(Math.max(w, h)).toBeLessThanOrEqual(1920);
    }
  });
});

describe('delivery', () => {
  it('is 1080p or 720p, never larger', () => {
    for (const shape of Object.keys(SHAPES) as Shape[]) {
      expect(sizeOf(shape, '1080p')).toEqual([...SHAPES[shape]]);
      expect(Math.max(...sizeOf(shape, '720p'))).toBeLessThanOrEqual(1280);
    }
    expect(() => planOf(order({ size: '4k' }))).toThrow();
  });
  it('runs at 24 for cinema and 30 to 60 otherwise', () => {
    expect(planOf(order({ fps: 30 })).frames).toBe(105);
    expect(() => planOf(order({ fps: 25 }))).toThrow();
    expect(() => planOf(order({ fps: 61 }))).toThrow();
  });
});

describe('white', () => {
  it('is never brighter than #EDEDED, whatever the brand', () => {
    for (const c of ['#FFFFFF', '#FDF6E3', '#1B6FA8']) {
      for (const out of [clampColour(c), filmWhite(c, 0.35)]) {
        for (const v of rgbOf(out)) expect(v).toBeLessThanOrEqual(WHITE_MAX);
      }
    }
    const d = pageFor(planOf(order({ sub: 'x' })), 'front', 1).data;
    expect([d.white, d.accent]).not.toContain('#FFFFFF');
    expect(Math.max(...rgbOf(heroJob(planOf(order())).job.face)))
      .toBeLessThanOrEqual(WHITE_MAX);
  });
});

describe('letter spacing', () => {
  it('is +150 to +300 for Latin and none for Arabic', () => {
    expect(trackingFor('Sahel')).toBe(200);
    expect(() => trackingFor('Sahel', 100)).toThrow();
    expect(() => trackingFor('Sahel', 320)).toThrow();
    expect(() => planOf(order({ tracking: 100 }))).toThrow();
    expect(trackingFor('ساحل', 300)).toBe(0);
    const d = pageFor(planOf(order({ words: 'ساحل', sub: 'أهلاً' })),
      'words').data;
    expect(d.track).toEqual({ words: 0, sub: 0 });
    const model = { kind: 'text' as const, text: 'ساحل', size: 100,
      font: 'Amiri-700.ttf', licence: 'OFL-1.1' as const, source: 't',
      depth: 20, bevel: 1, bevelSegments: 2, direction: 'auto' as const };
    expect(() => resolveType({ ...model, tracking: 200 }, FONT_DIR))
      .toThrow(/joined/);
  });
  it('widens the solid letters', () => {
    const at = (tracking: number) => heroJob(planOf(order({ tracking })))
      .job.width;
    expect(at(300)).toBeGreaterThan(at(150));
  });
});

describe('letters', () => {
  it('are filed with a free licence; no system family is named', () => {
    for (const s of Object.values(LETTER_STYLES)) {
      for (const f of [s.latin, s.arabic]) {
        expect(fs.existsSync(path.join(FONT_DIR, f.file))).toBe(true);
        const licence = `${f.file.replace(/(-Bold)?\.(ttf|otf)$/, '')}`;
        expect(fs.readFileSync(path.join(FONT_DIR, `${licence}-OFL.txt`),
          'utf8')).toMatch(/SIL Open Font License/i);
      }
    }
    for (const style of Object.keys(LETTER_STYLES)) {
      for (const words of ['Sahel', 'ساحل']) {
        const { html } = pageFor(planOf(order({ style, words })), 'words');
        expect(html).not.toMatch(
          /sans-serif|serif|monospace|Arial|Helvetica|system-ui|local\(/);
      }
    }
  });
  it('shapes every style in both scripts from the filed face', () => {
    for (const style of Object.keys(LETTER_STYLES)) {
      for (const words of ['SAHEL COAST 7', 'ساحل الخليج']) {
        const p = planOf(order({ style, words, shape: '9:16' }));
        expect(heroJob(p).job.lines.length).toBe(2);
      }
    }
  });
});

describe('overlapping letters', () => {
  it('never share a front face, which would flicker dark', () => {
    const { mesh } = resolveType({ kind: 'text', text: 'AV', size: 100,
      font: 'Cinzel-700.ttf', licence: 'OFL-1.1', source: 't', depth: 20,
      bevel: 1, bevelSegments: 2, direction: 'auto' }, FONT_DIR);
    const fronts = new Set<number>();
    for (let i = 0; i < mesh.positions.length; i += 3) {
      if (mesh.normals[i + 2]! === 1) {
        fronts.add(Number(mesh.positions[i + 2]!.toFixed(3)));
      }
    }
    expect(fronts.size).toBeGreaterThan(1);
  });
});

describe('safe area', () => {
  it('holds the solid title at the end of its drift, every shape', () => {
    for (const shape of Object.keys(SHAPES) as Shape[]) {
      for (const words of ['SAHEL COAST', 'ساحل الخليج']) {
        const { job } = heroJob(planOf(order({ shape, words, sub: 'x' })));
        const s = safeRect(shape);
        const w = job.width * job.px * 1.05, h = job.height * job.px * 1.05;
        expect((SHAPES[shape][0] - w) / 2).toBeGreaterThanOrEqual(s.x);
        expect(job.cy - h / 2).toBeGreaterThanOrEqual(s.y);
        expect(job.cy + h / 2).toBeLessThanOrEqual(s.y + s.h);
      }
    }
  });
  it('splits a long title in two on a tall frame only', () => {
    expect(heroLines('A B', 1080, 1920)).toEqual(['A', 'B']);
    expect(heroLines('A B', 1920, 1080)).toEqual(['A B']);
  });
});
