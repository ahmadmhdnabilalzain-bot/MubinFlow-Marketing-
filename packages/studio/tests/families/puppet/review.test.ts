// Review findings: inputs the rig and pose code let through.
import { describe, expect, it } from 'vitest';
import { puppet } from '../../../src/families/puppet';
import { FIGURE } from '../../../src/families/puppet/cases';
import {
  anglesAt, parseTracks, presetTracks,
} from '../../../src/families/puppet/pose';
import {
  parseRig, worldMatrices, validateRig,
} from '../../../src/families/puppet/rig';

const base = (over: object) => ({ ...FIGURE, ...over });
const joint = (extra: object) => ({ id: 'a', pivot: [0, 0], ...extra });
const one = (j: object) => ({ size: [10, 10], joints: [j],
  layers: [{ id: 'l', joint: (j as { id: string }).id, kind: 'rect',
    box: [0, 0, 1, 1] }] });

describe('rig: numbers the rig must refuse', () => {
  it('refuses a joint limit or rest that is not a number', () => {
    for (const bad of [{ min: 'low' }, { max: null }, { rest: 'x' },
      { min: Infinity }]) {
      expect(validateRig(one(joint(bad))).join(' ')).toMatch(
        /joint "a": (min|max|rest) must be a number/);
    }
  });

  it('refuses a spring too stiff or too damped to integrate', () => {
    const why = validateRig(one(joint({ spring: { stiffness: 1e7,
      damping: 1 } }))).join(' ');
    expect(why).toMatch(/spring/);
    expect(validateRig(one(joint({ spring: { stiffness: 100,
      damping: 1e5 } }))).join(' ')).toMatch(/spring/);
  });
});

describe('joint ids that are names of object properties', () => {
  const ids = ['constructor', 'toString', '__proto__', 'hasOwnProperty'];
  it('give each joint its own matrix and angle', () => {
    for (const id of ids) {
      const rig = parseRig(JSON.stringify({ size: [100, 100], joints: [
        { id, pivot: [50, 50] }], layers: [{ id: 'l', joint: id,
        kind: 'rect', box: [0, 0, 10, 10] }] }));
      const t = parseTracks(JSON.stringify([{ joint: id,
        keys: [{ f: 0, a: 90 }] }]), rig);
      const a = anglesAt(rig, t, 0, 24);
      expect(Object.keys(a)).toEqual([id]);
      expect(a[id]).toBe(90);
      const m = worldMatrices(rig, a)[id] as unknown as number[];
      expect(Array.isArray(m)).toBe(true);
      expect(m[0]).toBeCloseTo(0, 6);
      expect(m[1]).toBeCloseTo(1, 6);
    }
  });
});

describe('a stiff spring stays finite', () => {
  it('gives finite angles inside the limits for the stiffest allowed', () => {
    const rig = parseRig(JSON.stringify(base({ joints: FIGURE.joints.map(
      (j) => j.id === 'tail' ? { ...j, spring: { stiffness: 20000,
        damping: 100 } } : j) })));
    const t = presetTracks('wave-nod', rig, 72);
    for (const f of [0, 20, 40, 71]) {
      const a = anglesAt(rig, t, f, 12).tail!;
      expect(Number.isFinite(a)).toBe(true);
      expect(Math.abs(a)).toBeLessThanOrEqual(60);
    }
  });
});

describe('a preset on a clip too short for it', () => {
  const rig = parseRig(JSON.stringify(FIGURE));
  const props = (len: number) => ({ rig: JSON.stringify(FIGURE),
    motion: 'wave', x: 0.1, y: 0.05, w: 0.8, h: 0.9, len });
  it('is refused in words by the component check', () => {
    const why = puppet.check!(props(12) as never,
      { clipFrames: 12 } as never);
    expect(why.join(' ')).toMatch(/too short|frames must rise/);
  });
  it('passes on a clip long enough', () => {
    expect(puppet.check!(props(72) as never,
      { clipFrames: 72 } as never)).toEqual([]);
    expect(presetTracks('wave', rig, 72).length).toBe(2);
  });
});
