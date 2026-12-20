import { describe, expect, it } from 'vitest';
import { outlineText } from '../../../../vector-kit/src/index';
import { DUBAI, DUBAI_AR } from '../../../src/families/write-on/cases';
import {
  boundsOf, contoursOf, outlineFault, outlineOf, wholePath,
} from '../../../src/families/write-on/outline';
import { plainNodes } from '../../../src/families/write-on';
import { walk, type StudioNode } from '../../../src/node';

const SQUARE = 'M0 0H10V-10H0Z';
const AR = { text: 'دبي', lang: 'ar' as const };
const props = (o: typeof DUBAI_AR) => ({ text: AR,
  outline: o.d, outlineWidth: o.width, outlineAscent: o.ascent,
  outlineDescent: o.descent, span: 0.8, y: 0.5, align: 'centre' as const,
  color: '#ffffff', edge: 5, delay: 6, duration: 48,
  ease: 'standard' as const });

describe('contoursOf', () => {
  it('cuts path data into closed shapes, each absolute and alone', () => {
    const cs = contoursOf(`${SQUARE}M20 0h5v-5h-5z`);
    expect(cs).toHaveLength(2);
    expect(cs[1]?.d).toBe('M20 0 L25 0 L25 -5 L20 -5 Z');
    expect(cs[1]).toMatchObject({ x0: 20, x1: 25, y0: -5, y1: 0 });
  });

  it('reads small and capital commands to the same shapes', () => {
    const rel = contoursOf('M5 5c0 -2 2 -4 4 -4s4 2 4 4q1 1 2 0z');
    const abs = contoursOf('M5 5C5 3 7 1 9 1S13 3 13 5Q14 6 15 5Z');
    expect(rel[0]?.d).toBe(abs[0]?.d);
  });

  it('refuses an arc and a bad command in words', () => {
    expect(() => contoursOf('M0 0A5 5 0 0 1 10 0Z')).toThrow(/arc/);
    expect(() => contoursOf('M0 0X1 1')).toThrow(/not a path command/);
    expect(() => contoursOf('M0')).toThrow(/needs 2 numbers/);
  });
});

describe('the outline of a joined Arabic word', () => {
  it('is one path whole-run shaped, never one per letter', async () => {
    const run = await outlineText('noto-sans-arabic-bold', 'دبي', 200);
    expect(typeof run.d).toBe('string');
    expect(run.contextual).toBeGreaterThan(0);
    const plain = plainNodes(props(DUBAI_AR));
    const kinds: string[] = [];
    walk(plain, (n: StudioNode) => kinds.push(n.tag));
    expect(kinds).toEqual(['path']);
    expect(plain[0]?.attrs?.d).toBe(wholePath(DUBAI_AR.d));
  });

  it('is what the shaper makes today (the frozen data has not drifted)',
    async () => {
      const ar = await outlineText('noto-sans-arabic-bold', 'دبي', 200);
      const en = await outlineText('noto-sans-bold', 'Dubai', 200);
      for (const [run, frozen] of [[ar, DUBAI_AR], [en, DUBAI]] as const) {
        const now = outlineOf(run);
        expect(now.width).toBeCloseTo(frozen.width, 0);
        expect(now.ascent).toBe(frozen.ascent);
        expect(now.descent).toBe(frozen.descent);
        const a = boundsOf(contoursOf(now.d));
        const b = boundsOf(contoursOf(frozen.d));
        for (const k of ['x0', 'y0', 'x1', 'y1'] as const) {
          expect(Math.abs(a[k] - b[k])).toBeLessThan(0.3);
        }
        expect(contoursOf(now.d)).toHaveLength(contoursOf(frozen.d).length);
      }
    });
});

describe('outlineFault', () => {
  const ok = { d: SQUARE, width: 10, ascent: 12, descent: 2 };

  it('lets a good outline through', () => {
    expect(outlineFault(ok)).toBeNull();
    expect(outlineFault(DUBAI)).toBeNull();
    expect(outlineFault(DUBAI_AR)).toBeNull();
  });

  it('says what is wrong in words', () => {
    expect(outlineFault({ ...ok, width: 0 })).toMatch(/no size/);
    expect(outlineFault({ ...ok, d: 'M0 0A1 1 0 0 1 2 2' }))
      .toMatch(/arc/);
    expect(outlineFault({ ...ok, d: 'Z' })).toMatch(/no shapes/);
    expect(outlineFault({ ...ok, width: 3 })).toMatch(/reaches outside/);
    const many = Array.from({ length: 401 }, () => SQUARE).join('');
    expect(outlineFault({ ...ok, d: many })).toMatch(/401 shapes/);
  });
});

describe('outlineOf', () => {
  it('takes the room above and below from the ink', () => {
    const o = outlineOf({ d: 'M0 -50h40v60h-40z', width: 40 });
    expect(o.ascent).toBeGreaterThanOrEqual(50);
    expect(o.ascent).toBeLessThan(54);
    expect(o.descent).toBeGreaterThanOrEqual(10);
    expect(o.descent).toBeLessThan(14);
  });
});
