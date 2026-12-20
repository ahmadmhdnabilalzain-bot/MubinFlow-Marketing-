// Review round (cap-batch3): faults found in the first build.
import { describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import { geoGlobe, pairsOf, type Props as GlobeProps }
  from '../../../src/families/geo/globe';
import { geoRoute, type Props as RouteProps }
  from '../../../src/families/geo/route';

type Rec = Record<string, unknown>;
const env = { clipFrames: 300 } as never;
const route = (o: Rec = {}) => resolveProps(geoRoute,
  { duration: 60, ...o }) as unknown as RouteProps & Rec;
const globe = (o: Rec = {}) =>
  resolveProps(geoGlobe, o) as unknown as GlobeProps & Rec;
const said = (list: string[] | undefined): string => (list ?? []).join(' ');

describe('globe arcs are two different cities each', () => {
  it('refuses an arc from a city to itself', () => {
    expect(said(geoGlobe.check?.(globe({ arcs: 'dubai>dubai' }), env)))
      .toMatch(/two different cities/);
  });
  it('refuses a chain, which would drop its later legs', () => {
    expect(said(geoGlobe.check?.(
      globe({ arcs: 'dubai>abu-dhabi>fujairah' }), env)))
      .toMatch(/from>to/);
  });
  it('refuses a name with no arrow, in words', () => {
    expect(said(geoGlobe.check?.(globe({ arcs: 'dubai' }), env)))
      .toMatch(/from>to/);
  });
  it('still reads the usual list, spaces and a trailing comma', () => {
    expect(pairsOf(' dubai > abu-dhabi , sharjah>ajman, ').length).toBe(2);
  });
});

describe('the map box stays inside the safe zone', () => {
  it('refuses a route box that runs past the right or the bottom', () => {
    expect(said(geoRoute.check?.(route({ x: 0.5, w: 0.9 }), env)))
      .toMatch(/x \+ w/);
    expect(said(geoRoute.check?.(route({ y: 0.5, h: 0.9 }), env)))
      .toMatch(/y \+ h/);
  });
  it('refuses a globe box that runs past the right or the bottom', () => {
    expect(said(geoGlobe.check?.(globe({ x: 0.5, w: 0.9 }), env)))
      .toMatch(/x \+ w/);
    expect(said(geoGlobe.check?.(globe({ y: 0.5, h: 0.9 }), env)))
      .toMatch(/y \+ h/);
  });
  it('accepts the defaults and a box that fills the zone', () => {
    expect(geoRoute.check?.(route(), env)).toEqual([]);
    expect(geoGlobe.check?.(globe(), env)).toEqual([]);
    expect(geoRoute.check?.(route({ x: 0, y: 0, w: 1, h: 1 }), env))
      .toEqual([]);
  });
});
