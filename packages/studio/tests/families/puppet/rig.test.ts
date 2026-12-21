import { describe, expect, it } from 'vitest';
import {
  apply, clampAngle, parseRig, validateRig, worldMatrices,
} from '../../../src/families/puppet/rig';
import { FIGURE } from '../../../src/families/puppet/cases';

const rig = parseRig(JSON.stringify(FIGURE));
const none = { hip: 0, neck: 0, shoulder: 0, elbow: 0, tail: 0 };
const at = (angles: Record<string, number>, id: string, x: number,
  y: number) => apply(worldMatrices(rig, { ...none, ...angles })[id]!, x, y);
const near = (a: readonly number[], b: readonly number[]) => {
  expect(a[0]).toBeCloseTo(b[0] as number, 6);
  expect(a[1]).toBeCloseTo(b[1] as number, 6);
};
const joint = (id: string) => rig.joints.find((j) => j.id === id)!;

describe('rig: the parent chain', () => {
  it('rotating the shoulder carries the forearm with it', () => {
    const hand = joint('elbow').pivot;
    near(at({}, 'elbow', hand[0], hand[1]), hand);
    const moved = at({ shoulder: -90 }, 'elbow', hand[0], hand[1]);
    expect(Math.hypot(moved[0] - hand[0], moved[1] - hand[1]))
      .toBeGreaterThan(20);
  });

  it('rotating the root moves every joint', () => {
    for (const id of ['neck', 'shoulder', 'elbow', 'tail']) {
      const pv = joint(id).pivot;
      const m = at({ hip: 30 }, id, pv[0], pv[1]);
      expect(Math.hypot(m[0] - pv[0], m[1] - pv[1]), id).toBeGreaterThan(5);
    }
  });
});

describe('rig: pivots', () => {
  it('a joint turns about its own pivot, which stays where it is', () => {
    const s = joint('shoulder').pivot;
    near(at({ shoulder: 75 }, 'shoulder', s[0], s[1]), s);
    const n = joint('neck').pivot;
    near(at({ neck: -20 }, 'neck', n[0], n[1]), n);
  });

  it('a point away from the pivot turns by the angle', () => {
    const s = joint('shoulder').pivot;
    const q = at({ shoulder: 90 }, 'shoulder', s[0], s[1] + 100);
    near(q, [s[0] - 100, s[1]]);
  });
});

describe('rig: joint limits', () => {
  it('clamp the angle to the joint range', () => {
    const e = joint('elbow');
    expect(clampAngle(e, 500)).toBe(e.max);
    expect(clampAngle(e, -500)).toBe(e.min);
    expect(clampAngle(e, 10)).toBe(10);
  });
});

describe('rig: JSON refused in words', () => {
  const bad = (change: (r: any) => void): string[] => {
    const r = JSON.parse(JSON.stringify(FIGURE));
    change(r);
    return validateRig(r);
  };
  it('accepts the figure', () => expect(validateRig(FIGURE)).toEqual([]));
  it('names an unknown parent', () => {
    expect(bad((r) => { r.joints[1].parent = 'knee'; })
      .join(' ')).toMatch(/joint "neck".*parent "knee".*no joint/);
  });
  it('names a cycle', () => {
    expect(bad((r) => { r.joints[0].parent = 'tail'; })
      .join(' ')).toMatch(/cycle/);
  });
  it('names a duplicate joint', () => {
    expect(bad((r) => { r.joints[2].id = 'neck'; })
      .join(' ')).toMatch(/two joints named "neck"/);
  });
  it('names a layer on a missing joint', () => {
    expect(bad((r) => { r.layers[0].joint = 'wing'; })
      .join(' ')).toMatch(/layer "body".*joint "wing"/);
  });
  it('names limits the wrong way round and a missing source', () => {
    expect(bad((r) => { r.joints[3].min = 50; r.joints[3].max = -50; })
      .join(' ')).toMatch(/min .* above its max/);
    expect(bad((r) => { r.layers[1] = { id: 'face', joint: 'neck',
      kind: 'image', box: [0, 0, 10, 10] }; })
      .join(' ')).toMatch(/layer "face".*needs a source/);
  });
  it('names a spring set on a spring', () => {
    expect(bad((r) => { r.joints[1].spring = { stiffness: 90,
      damping: 8 }; r.joints[4].parent = 'neck'; })
      .join(' ')).toMatch(/spring.*under another spring/);
  });
  it('refuses text that is not JSON, in a sentence', () => {
    expect(() => parseRig('{nope')).toThrow(/rig is not valid JSON/);
    expect(() => parseRig('[]')).toThrow(/rig must be an object/);
  });
});
