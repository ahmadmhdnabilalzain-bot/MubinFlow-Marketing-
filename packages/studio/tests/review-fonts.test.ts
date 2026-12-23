// A font's staged name keeps two files apart, whatever their script.
import { describe, expect, it } from 'vitest';
import { stagedFont } from '../src/page';

const PAIRS = [
  ['/brand/خط-عريض.ttf', '/brand/خط-رفيع.ttf'],
  ['/brand/عميل/font.ttf', '/brand/شعار/font.ttf'],
  ['fonts/a b.ttf', 'fonts/a_b.ttf'],
];

describe('the staged name of a font', () => {
  it.each(PAIRS)('%s and %s stay two files', (a, b) => {
    expect(stagedFont(a)).not.toBe(stagedFont(b));
  });
  it('is one plain file name that keeps the type', () => {
    for (const f of PAIRS.flat()) {
      expect(stagedFont(f)).toMatch(/^[\w.-]{1,200}\.ttf$/);
    }
  });
});
