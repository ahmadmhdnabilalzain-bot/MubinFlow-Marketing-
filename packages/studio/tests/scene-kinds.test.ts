// The plumbing of the three scene-level kinds, without a browser:
// box effects, joins, camera and finish through composition, scene
// and validation.
import { describe, expect, it } from 'vitest';
import { combineBoxes } from '../src/box';
import { cameraBox, combineStates } from '../src/camera';
import { cameraAt, joinsAt, windowProgress } from '../src/scenefx';
import { sceneAt } from '../src/scene';
import { validateComposition, format } from '../src/validate';
import { finishOf, joinOf, moveOf } from '../src/registry';
import { composition, fakeMeasure, prepared } from './helpers';

const glow = (id: string, from: number, to: number) =>
  ({ id, component: 'glow', from, to, props: {} });

function raw(extra: Record<string, unknown>, tracks?: unknown[]) {
  const base = composition([glow('a', 0, 79), glow('b', 40, 119)],
    extra) as Record<string, unknown>;
  if (tracks) base.tracks = tracks;
  return base;
}

const cross = { id: 'x', kind: 'dissolve', out: 'a', in: 'b', at: 40,
  frames: 40, props: {} };

function refuse(r: unknown): string {
  const v = validateComposition(r);
  return v.ok ? '' : v.refusals.map(format).join('\n');
}

function parsed(r: unknown) {
  const v = validateComposition(r);
  if (!v.ok) throw new Error(v.refusals.map(format).join('; '));
  return v.composition;
}

describe('box effects combine in a fixed order', () => {
  it('writes transforms in order, multiplies opacity, chains filters', () => {
    const b = combineBoxes([
      { style: { transform: 'scale(2)', opacity: 0.5 },
        filters: [{ name: 'feGaussianBlur', attrs: { stdDeviation: 2 } }] },
      { style: { transform: 'rotate(5deg)', opacity: 0.5, color: 'red' },
        filters: [{ name: 'feOffset', attrs: { dx: 3 } }] },
      { style: { color: 'blue' } }]);
    expect(b?.style).toEqual({ transform: 'scale(2) rotate(5deg)',
      opacity: 0.25, color: 'blue' });
    expect(b?.filters?.map((f) => f.name)).toEqual(['feGaussianBlur',
      'feOffset']);
  });

  it('is null when nothing is asked', () => {
    expect(combineBoxes([])).toBeNull();
    expect(combineBoxes([{}, { style: {} }])).toBeNull();
  });
});

describe('the camera state and the box it makes', () => {
  it('adds x, y and roll, multiplies zoom, last focus wins', () => {
    const s = combineStates([{ x: 10, zoom: 2, roll: 1, focus: 1 },
      { x: 5, y: 4, zoom: 1.5, roll: 2, focus: 3, aperture: 7 }, {}]);
    expect(s).toEqual({ x: 15, y: 4, zoom: 3, roll: 3, focus: 3,
      aperture: 7 });
  });

  it('shifts by -x/d, scales by 1 + (zoom-1)/d, rolls', () => {
    const s = { x: 80, y: -40, zoom: 1.5, roll: 2 };
    expect(cameraBox(s, 4, false, 1080)?.style?.transform).toBe(
      'rotate(2deg) scale(1.125) translate(-20px, 10px)');
    expect(cameraBox(s, 1, false, 1080)?.style?.transform).toBe(
      'rotate(2deg) scale(1.5) translate(-80px, 40px)');
  });

  it('never moves a fixed track, and does nothing at rest', () => {
    const s = { x: 80, y: 0, zoom: 2, roll: 0 };
    expect(cameraBox(s, 1, true, 1080)).toBeNull();
    expect(cameraBox({ x: 0, y: 0, zoom: 1, roll: 0 }, 3, false, 1080))
      .toBeNull();
  });

  it('blurs by the distance from the focus: aperture * |1/d - 1/f|', () => {
    const s = { x: 0, y: 0, zoom: 1, roll: 0, focus: 1, aperture: 10 };
    const f = (d: number) => cameraBox(s, d, false, 1080)?.filters?.[0]
      ?.attrs.stdDeviation;
    expect(f(1)).toBeUndefined();
    expect(f(2)).toBeCloseTo(5, 3);
    expect(f(4)).toBeCloseTo(7.5, 3);
    expect(f(0.5)).toBeCloseTo(10, 3);
  });
});

describe('the camera over a composition', () => {
  const move = { id: 'm', kind: 'push', from: 10, to: 59,
    props: { zoom: 2, travel: 0.5, ease: 'linear' } };
  const c = () => parsed(raw({ camera: { moves: [move] } }));

  it('acts only inside its own window, and holds after the travel', () => {
    expect(cameraAt(c(), 9).zoom).toBe(1);
    expect(cameraAt(c(), 10).zoom).toBe(1);
    expect(cameraAt(c(), 60).zoom).toBe(1);
    expect(cameraAt(c(), 59).zoom).toBeCloseTo(2, 9);
    expect(cameraAt(c(), 34.5).zoom).toBeCloseTo(2, 9);
  });

  it('moves a deeper track less, and a fixed track not at all', () => {
    const tr = (id: string, depth: number, fixed = false) =>
      ({ id, depth, fixed, clips: [glow(`c-${id}`, 0, 119)] });
    const r = raw({ camera: { moves: [move] } },
      [tr('near', 1), tr('far', 5), tr('stay', 1, true)]);
    const layers = sceneAt(prepared(parsed(r)), 59, fakeMeasure);
    const t = (id: string) => layers.find((l) => l.clipId === `c-${id}`)
      ?.box?.style?.transform;
    expect(t('near')).toBe('scale(2)');
    expect(t('far')).toBe('scale(1.2)');
    expect(t('stay')).toBeUndefined();
  });
});

describe('joins over a composition', () => {
  const c = () => parsed(raw({ joins: [cross] }));

  it('runs progress 0 to 1 across the window', () => {
    expect(windowProgress(40, 40, 40)).toBe(0);
    expect(windowProgress(79, 40, 40)).toBe(1);
    expect(windowProgress(59.5, 40, 40)).toBeCloseTo(0.5, 9);
  });

  it('holds the clips at the first and last state outside the window',
    () => {
      const op = (f: number, id: string) =>
        joinsAt(c(), f).boxes.get(id)?.[0]?.style?.opacity;
      expect(op(10, 'b')).toBe(0);
      expect(op(10, 'a')).toBe(1);
      expect(op(100, 'a')).toBe(0);
      expect(op(100, 'b')).toBe(1);
      expect((op(59.5, 'a') as number) + (op(59.5, 'b') as number))
        .toBeCloseTo(1, 9);
    });

  it('puts the box on the layers and leaves others alone', () => {
    const layers = sceneAt(prepared(c()), 60, fakeMeasure);
    const a = layers.find((l) => l.clipId === 'a');
    expect(typeof a?.box?.style?.opacity).toBe('number');
    expect(sceneAt(prepared(parsed(raw({}))), 60, fakeMeasure)
      .every((l) => l.box === undefined)).toBe(true);
  });
});

describe('refusals that say what to change', () => {
  it('a clip that ends before the window does, by how many frames', () => {
    const r = refuse(raw({ joins: [{ ...cross, frames: 50 }] }));
    expect(r).toContain('join "x" (dissolve)');
    expect(r).toContain('clip "a" ends at 79 but the window runs to 89');
    expect(r).toContain('extend its "to" by 10 frames');
  });

  it('a clip that starts after the window opens', () => {
    const r = refuse(raw({ joins: [{ ...cross, at: 30, frames: 20 }] }));
    expect(r).toContain('clip "b" starts at 40 but the window opens at 30');
    expect(r).toContain('move its "from" back by 10 frames');
  });

  it('a clip that is not there, an unknown kind, a bad property', () => {
    expect(refuse(raw({ joins: [{ ...cross, in: 'zz' }] })))
      .toContain('"in" names clip "zz"');
    expect(refuse(raw({ joins: [{ ...cross, kind: 'spin' }] })))
      .toContain('unknown join kind "spin"; known: dissolve');
    expect(refuse(raw({ joins: [{ ...cross, props: { ease: 'x' } }] })))
      .toContain('ease must be one of');
  });

  it('a camera move out of order or of an unknown kind', () => {
    const m = { id: 'm', kind: 'push', from: 50, to: 20, props: {} };
    expect(refuse(raw({ camera: { moves: [m] } })))
      .toContain('"to" must be after "from"');
    expect(refuse(raw({ camera: { moves: [{ ...m, to: 90,
      kind: 'whip' }] } }))).toContain('unknown move kind "whip"');
    expect(refuse(raw({ camera: { moves: [{ ...m, to: 90,
      props: { zoom: 9 } }] } }))).toContain('zoom is at most 3');
  });

  it('a track depth out of range, a finish step out of range', () => {
    expect(refuse(raw({}, [{ id: 't', depth: 30, clips: [] }])))
      .toContain('depth');
    const f = { id: 'f', kind: 'vignette', from: 50, to: 10, props: {} };
    expect(refuse(raw({ finish: [f] }))).toContain('finish "f" (vignette)');
    expect(refuse(raw({ finish: [{ ...f, from: 0, to: 9,
      props: { amount: 3 } }] }))).toContain('amount is at most 1');
  });

  it('a join id that is also a clip id, duplicate ids', () => {
    expect(refuse(raw({ joins: [{ ...cross, id: 'a' }] })))
      .toContain('must differ from every clip id');
    expect(refuse(raw({ joins: [cross, cross] })))
      .toContain('join ids must be unique');
  });
});

describe('ids that are not own keys are unknown, not a crash', () => {
  const ids = ['toString', 'constructor', '__proto__', 'hasOwnProperty',
    'valueOf'];

  it.each(ids)('%s as a join, a move or a finish kind', (id) => {
    const j = refuse(raw({ joins: [{ ...cross, kind: id }] }));
    expect(j).toContain(`unknown join kind "${id}"`);
    const m = refuse(raw({ camera: { moves: [{ id: 'm', kind: id,
      from: 0, to: 9, props: {} }] } }));
    expect(m).toContain(`unknown move kind "${id}"`);
    const f = refuse(raw({ finish: [{ id: 'f', kind: id, props: {} }] }));
    expect(f).toContain(`unknown finish kind "${id}"`);
  });

  it('the lookups return undefined for them', () => {
    for (const id of ids) {
      expect(joinOf(id)).toBeUndefined();
      expect(moveOf(id)).toBeUndefined();
      expect(finishOf(id)).toBeUndefined();
    }
    expect(joinOf('dissolve')?.meta.id).toBe('dissolve');
  });
});
