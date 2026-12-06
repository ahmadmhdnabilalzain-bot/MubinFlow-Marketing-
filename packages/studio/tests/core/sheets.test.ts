import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

const DIR = new URL(
  '../../../../docs/research/s3-core-frames/', import.meta.url);
const NAMES = ['1-curves', '2-springs', '3-overshoot', '4-bounce',
  '5-stagger', '6-grid'];

describe('the six sheets', () => {
  it('exist as JPEG files under 80 KB', () => {
    for (const n of NAMES) {
      const b = fs.readFileSync(new URL(`${n}.jpg`, DIR));
      expect(b.length, n).toBeLessThan(80 * 1024);
      expect(b[0]).toBe(0xff);
      expect(b[1]).toBe(0xd8);
    }
  });
});
