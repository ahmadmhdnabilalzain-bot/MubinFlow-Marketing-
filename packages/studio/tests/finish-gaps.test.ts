import { describe, expect, it } from 'vitest';
import { validateComposition, format } from '../src/validate';
import { optionsOf } from '../src/cli-options';
import { composition } from './helpers';

const clip = { id: 'h', component: 'headline', from: 0, to: 89,
  props: { text: { text: 'Hi', lang: 'en' } } };
const push = (props: Record<string, unknown>) => ({ camera: { moves: [
  { id: 'm', kind: 'push', from: 0, to: 89, props }] } });
const DOF = { zoom: 1.1, focus: 1.8, aperture: 8 };
const piece = (extra: Record<string, unknown>) =>
  composition([clip], extra);
const gaps = (raw: unknown, finished = true): string[] => {
  const v = validateComposition(raw, { finished });
  return v.ok ? [] : v.refusals.map(format);
};

describe('4ae: a finished piece has motion blur and depth of field', () => {
  it('4ae: a piece with both passes the finished check', () => {
    expect(gaps(piece({ render: { blurSamples: 4 }, ...push(DOF) })))
      .toEqual([]);
  });
  it('4ae: a piece without motion blur is refused, saying what to set',
    () => {
      const r = gaps(piece({ ...push(DOF) }));
      expect(r).toHaveLength(1);
      expect(r[0]).toContain('no motion blur');
      expect(r[0]).toContain('blurSamples');
    });
  it('4ae: a piece without depth of field is refused', () => {
    const r = gaps(piece({ render: { blurSamples: 4 },
      ...push({ zoom: 1.1 }) }));
    expect(r).toHaveLength(1);
    expect(r[0]).toContain('no depth of field');
    expect(gaps(piece({ render: { blurSamples: 4 },
      ...push({ focus: 2, aperture: 0 }) }))).toHaveLength(1);
  });
  it('4ae: a draft or a single feature is not held to it', () => {
    expect(gaps(piece({}), false)).toEqual([]);
  });
  it('4ae: the render command takes --finished', () => {
    expect(optionsOf(['--finished']).finished).toBe(true);
    expect(optionsOf([]).finished).toBeUndefined();
  });
});
