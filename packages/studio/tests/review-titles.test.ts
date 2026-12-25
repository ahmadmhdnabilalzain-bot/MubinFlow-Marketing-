// Faults found in review of the title kit.
import { describe, expect, it } from 'vitest';
import { titleName } from '../src/titles/make';
import { planOf, readingProblem } from '../src/titles/order';
import { PAGE_JS } from '../src/titles/page-runtime';

const order = (over: object = {}) => ({ piece: 'card', words: 'DAY ONE',
  brand: { primary: '#1B6FA8', accent: '#FFFFFF' }, style: 'futura',
  shape: '9:16', ...over });

describe('file names', () => {
  it('keeps two cards of one shape and language apart', () => {
    const a = titleName(planOf(order()));
    const b = titleName(planOf(order({ words: 'DAY TWO' })));
    expect(a).not.toBe(b);
    expect(titleName(planOf(order()))).toBe(a);
    expect(a).toMatch(/^card-9x16-en-[0-9a-f]{8}\.mov$/);
  });
});

describe('time on screen', () => {
  const eight = { words: 'SEVEN DAYS AT SEA', sub: 'From Ras Al Khaimah' };
  const onScreen = (o: object) => {
    const p = planOf(order(o));
    return (p.frames - (p.hitFrames[0] - 4)) / p.fps;
  };
  it('is at least 1.5 s plus 0.3 s a word by default', () => {
    expect(onScreen(eight)).toBeGreaterThanOrEqual(1.5 + 0.3 * 8);
    expect(planOf(order()).seconds).toBe(2.5);
  });
  it('refuses a length too short to read', () => {
    expect(readingProblem(planOf(order({ ...eight, seconds: 3 }))))
      .toMatch(/too short/);
    expect(readingProblem(planOf(order(eight)))).toBeNull();
  });
});

describe('drawn objects', () => {
  it('draws no emblem in code (5bd)', () => {
    expect(PAGE_JS).not.toMatch(/border-radius:50%|clip-path|\.ellipse\(/);
  });
});
