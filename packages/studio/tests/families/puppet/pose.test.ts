import { describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import { puppet } from '../../../src/families/puppet';
import { FIGURE, MOTIONS } from '../../../src/families/puppet/cases';
import {
  anglesAt, parseTracks, presetTracks,
} from '../../../src/families/puppet/pose';
import { parseRig } from '../../../src/families/puppet/rig';
import type { Ctx, StudioNode } from '../../../src/node';

const rig = parseRig(JSON.stringify(FIGURE));
const wave = presetTracks('wave-nod', rig, 72);
const FPS = 24;
const ctx = (frame: number, sources = {}): Ctx => ({ clipId: 'c', frame,
  length: 72, fps: FPS, canvas: { width: 1080, height: 1920, fps: FPS,
    frames: 72 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 }, fonts: [],
  sources, derived: {}, measure: () => 0 }) as never;

describe('pose: tracks', () => {
  it('the wave lifts the arm and the nod bows the head', () => {
    const a = anglesAt(rig, wave, 14, FPS);
    expect(a.shoulder).toBeLessThan(-100);
    const nods = [28, 32, 36, 40].map((f) => anglesAt(rig, wave, f, FPS).neck!);
    expect(Math.max(...nods)).toBeGreaterThan(8);
  });

  it('clamps a track that asks for more than the joint allows', () => {
    const t = parseTracks(JSON.stringify([{ joint: 'elbow', keys: [
      { f: 0, a: 0 }, { f: 10, a: 400 }] }]), rig);
    expect(anglesAt(rig, t, 10, FPS).elbow)
      .toBe(rig.joints.find((j) => j.id === 'elbow')!.max);
  });

  it('refuses tracks in words', () => {
    expect(() => parseTracks('[{"joint":"wing","keys":[{"f":0,"a":0}]}]',
      rig)).toThrow(/track joint "wing"/);
    expect(() => parseTracks('[{"joint":"neck","keys":[{"f":5,"a":0},'
      + '{"f":2,"a":0}]}]', rig)).toThrow(/frames must rise/);
  });

  it('the same input gives the same angles', () => {
    for (const f of [0, 13, 40, 71]) {
      expect(anglesAt(rig, wave, f, FPS)).toEqual(anglesAt(rig, wave, f,
        FPS));
    }
  });
});

describe('pose: the secondary spring', () => {
  it('lags the head while it nods and settles once it stops', () => {
    const still = presetTracks('still', rig, 72);
    expect(anglesAt(rig, still, 30, FPS).tail).toBeCloseTo(0, 9);
    const moving = [26, 30, 34, 38].map((f) =>
      Math.abs(anglesAt(rig, wave, f, FPS).tail!));
    expect(Math.max(...moving)).toBeGreaterThan(1);
    const stop = presetTracks('nod', rig, 72);
    expect(Math.abs(anglesAt(rig, stop, 71, FPS).tail!)).toBeLessThan(0.25);
  });

  it('is a pure function of the frame (no hidden state)', () => {
    const a = anglesAt(rig, wave, 50, FPS).tail;
    anglesAt(rig, wave, 12, FPS);
    expect(anglesAt(rig, wave, 50, FPS).tail).toBe(a);
  });
});

describe('puppet component', () => {
  const rigJson = JSON.stringify(FIGURE);
  const props = (extra = {}) => resolveProps(puppet,
    { rig: rigJson, motion: 'wave-nod', ...extra }) as never;

  it('draws the five layers and moves them between frames', () => {
    const f0 = puppet.render(props(), ctx(0)) as StudioNode[];
    const f14 = puppet.render(props(), ctx(14)) as StudioNode[];
    expect(f0).toHaveLength(5);
    expect(JSON.stringify(f0)).not.toBe(JSON.stringify(f14));
    expect(JSON.stringify(puppet.render(props(), ctx(14))))
      .toBe(JSON.stringify(f14));
  });

  it('refuses a rig or a motion it cannot read, in words', () => {
    const env = { fps: FPS, clipFrames: 72 } as never;
    expect(puppet.check!(props({ rig: '{x' }), env).join(' '))
      .toMatch(/property "rig": rig is not valid JSON/);
    const noElbow = JSON.parse(rigJson);
    noElbow.joints = noElbow.joints.filter((j: any) => j.id !== 'elbow');
    noElbow.layers = noElbow.layers.filter((l: any) => l.joint !== 'elbow');
    expect(puppet.check!(props({ rig: JSON.stringify(noElbow) }), env)
      .join(' ')).toMatch(/motion "wave-nod" needs a joint named "elbow"/);
    expect(puppet.check!(props(), env)).toEqual([]);
  });

  it('needs the image of an image layer from the composition', () => {
    const r = JSON.parse(rigJson);
    r.layers[0] = { id: 'body', joint: 'hip', kind: 'image',
      source: 'figure-body', box: [100, 200, 120, 260] };
    const p = props({ rig: JSON.stringify(r) });
    expect(() => puppet.render(p, ctx(3))).toThrow(/figure-body/);
    const src = { 'figure-body': { id: 'figure-body', kind: 'image',
      url: 'a/body.png', width: 120, height: 260 } };
    const kids = puppet.render(p, ctx(3, src)) as StudioNode[];
    expect(kids[0]!.tag).toBe('img');
    expect(kids[0]!.src).toBe('a/body.png');
  });

  it('the motions listed for the cases all exist', () => {
    for (const m of MOTIONS) expect(presetTracks(m, rig, 72)).toBeDefined();
  });
});
