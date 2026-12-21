import { describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import type { Ctx, StudioNode } from '../../../src/node';
import { walk } from '../../../src/node';
import {
  boxOf, dotAt, geoGlobe, pairsOf, viewOf, type Props as GlobeProps,
} from '../../../src/families/geo/globe';
import {
  geoRoute, routeOf, type Props as RouteProps,
} from '../../../src/families/geo/route';
import {
  PLACES, arcPoints, cityOf, type City, type Xy,
} from '../../../src/families/geo/project';
import { family } from '../../../src/families/geo';
import {
  lengthOf, parsePath, pointAt,
} from '../../../src/families/graphics/pathkit';
import { FONTS, fakeMeasure } from '../../helpers';

type Rec = Record<string, unknown>;
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const ctxAt = (frame: number): Ctx => ({ clipId: 'c', frame, length: 90,
  fps: 30, canvas: { width: 1080, height: 1920, fps: 30, frames: 240 },
  safe: SAFE, fonts: FONTS, sources: {}, derived: {},
  measure: fakeMeasure });
const all = (nodes: StudioNode[]): StudioNode[] => {
  const out: StudioNode[] = [];
  walk(nodes, (n) => out.push(n));
  return out;
};
const route = (o: Record<string, unknown> = {}) =>
  resolveProps(geoRoute, { duration: 60, ...o }) as unknown as RouteProps & Rec;
const globe = (o: Record<string, unknown> = {}) =>
  resolveProps(geoGlobe, o) as unknown as GlobeProps & Rec;

describe('the data', () => {
  it('holds the UAE only, every point inside its bounds', () => {
    const { lat, lon } = PLACES.bounds;
    expect(PLACES.country).toBe('AE');
    expect(PLACES.cities.length).toBeGreaterThanOrEqual(7);
    for (const c of PLACES.cities) {
      expect(c.lat).toBeGreaterThanOrEqual(lat[0]);
      expect(c.lat).toBeLessThanOrEqual(lat[1]);
      expect(c.lon).toBeGreaterThanOrEqual(lon[0]);
      expect(c.lon).toBeLessThanOrEqual(lon[1]);
      expect(c.ar).toMatch(/^[\u0600-\u06FF ]+$/);
    }
    expect(() => cityOf('london')).toThrow(/not a city in the data/);
  });

  it('is public domain with its source written in the file', () => {
    expect(PLACES.licence).toMatch(/public domain/);
    const text = PLACES.source.join(' ');
    expect(text.length).toBeGreaterThan(80);
    expect(text).toMatch(/WGS84/);
  });

  it('lets no component offer a place outside it', () => {
    const ids = geoRoute.props.find((s) => s.name === 'from')?.options;
    expect(ids).toEqual(PLACES.cities.map((c) => c.id));
  });
});

describe('route length and draw length', () => {
  const dash = (f: number) => {
    const node = all(geoRoute.render(route(), ctxAt(f)))
      .find((n) => n.key === 'route') as StudioNode;
    const shown = Number(String(node.attrs?.['stroke-dasharray'])
      .split(' ')[0]);
    return { shown, d: String(node.attrs?.d) };
  };

  it('shows exactly the whole route once it is drawn', () => {
    const { shown, d } = dash(80);
    expect(shown).toBeCloseTo(lengthOf(parsePath(d)), 1);
    expect(shown).toBeGreaterThan(100);
  });

  it('shows the share of the length the frame has reached', () => {
    const whole = dash(89).shown;
    const mid = dash(6 + 30).shown;
    expect(mid / whole).toBeGreaterThan(0.2);
    expect(mid).toBeLessThan(whole);
    expect(dash(0).shown).toBe(0);
  });

  it('puts the head dot on the route at the drawn length', () => {
    const cmds = parsePath(routeOf(route(), ctxAt(0)));
    const head = all(geoRoute.render(route(), ctxAt(89)))
      .find((n) => n.key === 'head') as StudioNode;
    const end = pointAt(cmds, lengthOf(cmds));
    expect(head.attrs?.cx).toBeCloseTo(end[0], 6);
    expect(head.attrs?.cy).toBeCloseTo(end[1], 6);
  });

  it('is the same for the same input, frame for frame', () => {
    const run = () => JSON.stringify([0, 20, 50, 89].map((f) =>
      geoRoute.render(route(), ctxAt(f))));
    expect(run()).toBe(run());
  });
});

describe('arcs end on their cities', () => {
  const pr = globe();
  it('first and last point are the dots, in every frame', () => {
    for (const f of [0, 15, 45, 89]) {
      const ctx = ctxAt(f);
      const v = viewOf(pr, ctx, boxOf(pr, ctx));
      for (const [a, b] of pairsOf(pr.arcs)) {
        const pts = arcPoints(a, b, v, pr.lift, 64);
        const [da, db] = [dotAt(v, a), dotAt(v, b)];
        expect(pts[0]?.[0]).toBeCloseTo(da[0], 4);
        expect(pts[0]?.[1]).toBeCloseTo(da[1], 4);
        expect(pts[64]?.[0]).toBeCloseTo(db[0], 4);
        expect(pts[64]?.[1]).toBeCloseTo(db[1], 4);
      }
    }
  });

  it('rise between the ends, so the arc is not the chord', () => {
    const ctx = ctxAt(40);
    const v = viewOf(pr, ctx, boxOf(pr, ctx));
    const [a, b] = pairsOf(pr.arcs)[0] as [City, City];
    const pts = arcPoints(a, b, v, pr.lift, 64);
    const [m, p0, p1] = [pts[32], pts[0], pts[64]] as [Xy, Xy, Xy];
    const chord: Xy = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    expect(Math.hypot(m[0] - chord[0], m[1] - chord[1])).toBeGreaterThan(8);
  });

  it('draws three arcs and three dots, each arc by its length', () => {
    const nodes = all(geoGlobe.render(pr, ctxAt(85)));
    const arcs = nodes.filter((n) => /^arc-\d$/.test(n.key));
    const dots = nodes.filter((n) => n.key.startsWith('d-'));
    expect(arcs).toHaveLength(3);
    expect(dots).toHaveLength(4);
    for (const a of arcs) {
      const shown = Number(String(a.attrs?.['stroke-dasharray'])
        .split(' ')[0]);
      expect(shown).toBeCloseTo(lengthOf(parsePath(String(a.attrs?.d))), 1);
    }
  });
});

describe('Arabic labels', () => {
  const label = (lang: string) => all(geoGlobe.render(globe({ lang }),
    ctxAt(85))).filter((n) => n.key.startsWith('l-'));
  it('are set right to left, whole words, no letter spacing', () => {
    const ls = label('ar');
    expect(ls).toHaveLength(4);
    for (const n of ls) {
      expect(n.dir).toBe('rtl');
      expect(n.lang).toBe('ar');
      expect(n.style?.direction).toBe('rtl');
      expect(n.style?.letterSpacing).toBe(0);
      expect(n.ink).toBe(true);
    }
    expect(ls.map((n) => n.text)).toContain('دبي');
    expect(ls.map((n) => n.text)).toContain('أبوظبي');
  });

  it('are left to right in English, with the English names', () => {
    const ls = label('en');
    expect(ls.every((n) => n.dir === 'ltr')).toBe(true);
    expect(ls.map((n) => n.text)).toContain('Abu Dhabi');
  });

  it('stay inside the safe zone sideways', () => {
    for (const lang of ['en', 'ar']) {
      for (const n of label(lang)) {
        expect(Number(n.style?.left)).toBeGreaterThanOrEqual(SAFE.left);
        expect(Number(n.style?.left)).toBeLessThanOrEqual(1080 - SAFE.right);
      }
    }
  });

  it('are the route labels too', () => {
    const ls = all(geoRoute.render(route({ lang: 'ar' }), ctxAt(85)))
      .filter((n) => n.key.startsWith('l-'));
    expect(ls.map((n) => n.text)).toEqual(['دبي', 'أبوظبي']);
    expect(ls.every((n) => n.dir === 'rtl')).toBe(true);
  });
});

describe('refusals and the family', () => {
  const env = { clipFrames: 90 } as never;
  it('refuses a route to itself, an unknown city and a long draw', () => {
    expect(geoRoute.check?.(route({ to: 'dubai' }), env)?.join(' '))
      .toMatch(/two different cities/);
    expect(geoRoute.check?.(route({ duration: 90 }), env)?.join(' '))
      .toMatch(/ends at frame 96/);
    const bad = geoGlobe.check?.(globe({ arcs: 'dubai>paris' }), env);
    expect(bad?.join(' ')).toMatch(/"paris" is not a city/);
    expect(geoGlobe.check?.(globe(), env)).toEqual([]);
  });

  it('names its two components and renders four cases', () => {
    expect(family.id).toBe('geo');
    expect(family.components.map((c) => c.meta.id)).toEqual(
      ['geo-route', 'geo-globe']);
    expect(family.cases).toHaveLength(4);
  });
});

describe('label ground', () => {
  it('puts a solid dark plate under every label (4.5 to 1 floor)', () => {
    const grounds = (nodes: ReturnType<typeof geoRoute.render>) =>
      all(nodes).filter((n) => n.key.startsWith('g-'));
    const r = grounds(geoRoute.render(route({}), ctxAt(85)));
    expect(r).toHaveLength(2);
    const g = grounds(geoGlobe.render(globe({}), ctxAt(85)));
    expect(g).toHaveLength(4);
    for (const n of [...r, ...g]) {
      expect(n.style?.background).toBe('#101114');
      expect(Number(n.style?.width)).toBeGreaterThan(0);
    }
  });
});
