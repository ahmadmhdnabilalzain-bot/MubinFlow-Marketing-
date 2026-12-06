import { describe, expect, it } from 'vitest';
import { DOC } from '../../src/sound/doc';
import * as sound from '../../src/sound/index';

describe('DOC', () => {
  it.each(DOC.map((d) => [d.name, d] as const))(
    '%s: the worked call runs and gives the stated result',
    async (_n, d) => {
      expect(await d.worked.run()).toEqual(d.worked.result);
    }, 30000);

  it('names real exports and fills every field', () => {
    for (const d of DOC) {
      expect(typeof (sound as Record<string, unknown>)[d.name]).toBe(
        'function');
      for (const k of [d.purpose, d.notFor, d.worked.call]) {
        expect(k.length).toBeGreaterThan(10);
      }
      expect(d.params.length).toBeGreaterThan(0);
      expect(d.numbers.length).toBeGreaterThan(0);
    }
  });
});
