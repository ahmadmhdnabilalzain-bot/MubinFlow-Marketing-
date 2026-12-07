import { describe, expect, it } from 'vitest';
import { optionsOf } from '../src/cli-options';

describe('render flags', () => {
  it('reads --draft with and without a share', () => {
    expect(optionsOf(['--draft']).draft).toBe(0.5);
    expect(optionsOf(['--draft', '0.25']).draft).toBe(0.25);
    expect(optionsOf(['--draft', '3']).draft).toBe(0.5);
    expect(optionsOf([]).draft).toBeUndefined();
  });
  it('reads --no-measure and --workers', () => {
    const o = optionsOf(['--no-measure', '--workers', '2']);
    expect(o.skipMeasure).toBe(true);
    expect(o.workers).toBe(2);
  });
});
