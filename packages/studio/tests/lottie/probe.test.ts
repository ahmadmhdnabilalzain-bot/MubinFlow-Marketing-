import { describe, expect, it } from 'vitest';
import { probeLottie } from '../../src/lottie/probe';
import { badge, layer } from './fixtures';

const faults = (extra: Record<string, unknown>) => probeLottie(badge({
  layers: [layer(extra)] })).unsupported;

describe('probeLottie reads the file', () => {
  it('gives size, rate, frame count and length from the file', () => {
    const p = probeLottie(badge());
    expect([p.width, p.height, p.fps]).toEqual([400, 400, 30]);
    expect([p.inFrame, p.outFrame, p.frames]).toEqual([0, 60, 60]);
    expect(p.seconds).toBe(2);
    expect(p.layers).toBe(1);
    expect(p.unsupported).toEqual([]);
  });

  it('follows the work area, not a fixed length', () => {
    const p = probeLottie(JSON.stringify(badge({ ip: 12, op: 72, fr: 24,
      w: 1080, h: 1920 })));
    expect([p.frames, p.seconds, p.width, p.height]).toEqual([60, 2.5,
      1080, 1920]);
  });

  it('counts layers inside a pre-composition once', () => {
    const doc = badge({ assets: [{ id: 'c1', layers: [layer({ ty: 4 }),
      layer({ ty: 4 })] }], layers: [layer({ ty: 0, refId: 'c1' }),
      layer({ ty: 0, refId: 'c1' })] });
    expect(probeLottie(doc).layers).toBe(4);
  });

  it('refuses a broken file in words', () => {
    expect(() => probeLottie('{nope')).toThrow('not valid JSON');
    expect(() => probeLottie('[1]')).toThrow('not a JSON object');
    expect(() => probeLottie(badge({ w: undefined }))).toThrow('width');
    expect(() => probeLottie(badge({ fr: 0 }))).toThrow('frame rate');
    expect(() => probeLottie(badge({ op: 0 }))).toThrow('after its first');
  });
});

describe('probeLottie lists what the player cannot draw', () => {
  it('names a 3D layer', () => {
    expect(faults({ ty: 4, nm: 'cube', ddd: 1 })[0])
      .toBe('3D layer "cube": the player draws it flat, with no depth');
  });

  it('names a text layer and an audio layer', () => {
    expect(faults({ ty: 5, nm: 'title' })[0]).toContain('text layer "title"');
    expect(faults({ ty: 6, nm: 'beep' })[0]).toContain('audio layer "beep"');
  });

  it('names an expression and says it is not run', () => {
    const f = faults({ ty: 4, nm: 'wiggle', ks: { p: { a: 0, k: [0, 0],
      x: 'wiggle(2, 30)' } } });
    expect(f).toHaveLength(1);
    expect(f[0]).toContain('expressions on layer "wiggle"');
    expect(f[0]).toContain('not run');
  });

  it('names merge paths inside a group', () => {
    const f = faults({ ty: 4, nm: 'blob', shapes: [{ ty: 'gr',
      it: [{ ty: 'mm', mm: 1 }] }] });
    expect(f[0]).toContain('merge paths in layer "blob"');
  });

  it('names a layer effect', () => {
    expect(faults({ ty: 4, nm: 'glow', ef: [{ ty: 25 }] })[0])
      .toContain('layer effects on "glow"');
  });

  it('names a picture kept in a separate file, not an embedded one', () => {
    const doc = badge({ assets: [{ id: 'a', p: 'img.png', e: 0 },
      { id: 'b', p: 'data:image/png;base64,AA', e: 1 }],
    layers: [layer({ ty: 2, nm: 'photo', refId: 'a' }),
      layer({ ty: 2, nm: 'inline', refId: 'b' })] });
    const f = probeLottie(doc).unsupported;
    expect(f).toHaveLength(1);
    expect(f[0]).toContain('image layer "photo"');
    expect(f[0]).toContain('embed the picture');
  });

  it('says each fault once however many layers share it', () => {
    const doc = badge({ layers: [layer({ ty: 5, nm: 'a' }),
      layer({ ty: 5, nm: 'b' })] });
    expect(probeLottie(doc).unsupported).toHaveLength(2);
    const same = badge({ layers: [layer({ ty: 5, nm: 'a' }),
      layer({ ty: 5, nm: 'a' })] });
    expect(probeLottie(same).unsupported).toHaveLength(1);
  });

  it('finds a fault inside a pre-composition', () => {
    const doc = badge({ assets: [{ id: 'c', layers: [layer({ ty: 4,
      nm: 'deep', ddd: 1 })] }], layers: [layer({ ty: 0, refId: 'c' })] });
    expect(probeLottie(doc).unsupported[0]).toContain('"deep"');
  });
});
