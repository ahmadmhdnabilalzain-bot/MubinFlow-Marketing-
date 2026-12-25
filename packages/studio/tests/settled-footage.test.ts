// The soft plate is withdrawn (4ai) and a ramp never repeats a source
// frame (5ai).
import { describe, expect, it } from 'vitest';
import { speedRamp } from '../src/families/picture/speed-ramp';
import { picture } from '../src/components/picture';
import { propsSchema } from '../src/props';

describe('footage rules', () => {
  it('refuses the frame-repeating blend of a speed ramp', () => {
    const blend = speedRamp.props.filter((s) => s.name === 'blend');
    const schema = propsSchema(blend);
    expect(schema.safeParse({ blend: 'blend' }).success).toBe(true);
    expect(schema.safeParse({ blend: 'nearest' }).success).toBe(false);
  });
  it('promises no soft plate on a picture', () => {
    const said = [picture.meta.purpose, picture.meta.notFor,
      ...picture.props.map((s) => s.desc)].join(' ');
    expect(said).not.toMatch(/soft plate|own plate/);
  });
});
