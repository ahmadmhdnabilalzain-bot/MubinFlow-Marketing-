import { describe, expect, it } from 'vitest';
import { MARKETING_PRESETS } from '../src/presets';
import { IMAGE_LOOK_SLUGS, MARKETING_WEB_BLOCKS } from '../src/index';

describe('the image-look web block', () => {
  it('offers exactly the 84 presets as its looks', () => {
    expect(IMAGE_LOOK_SLUGS).toEqual(Object.keys(MARKETING_PRESETS));
    expect(IMAGE_LOOK_SLUGS).toHaveLength(84);
    const [d] = MARKETING_WEB_BLOCKS;
    expect(d?.id).toBe('image-look');
    expect(d?.props.properties?.look?.enum).toEqual(IMAGE_LOOK_SLUGS);
    expect(d?.props.properties?.look?.default).toSatisfy(
      (v: string) => IMAGE_LOOK_SLUGS.includes(v));
  });
});
