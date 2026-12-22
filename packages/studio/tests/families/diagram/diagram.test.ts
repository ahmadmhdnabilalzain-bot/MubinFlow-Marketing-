import { describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import type { Ctx, StudioNode } from '../../../src/node';
import {
  dOf, dotAt, edgeDraw, endOf, enters, nodeIn, nodeStart, pointAt, route,
  type Pt,
} from '../../../src/families/diagram/edges';
import {
  columnOf, crowded, layout, type Place, type Rect,
} from '../../../src/families/diagram/layout';
import {
  family, flowDiagram, linksOf, placeOf,
} from '../../../src/families/diagram';
import { FONTS, fakeMeasure } from '../../helpers';

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const SIZES = [{ width: 1080, height: 1920 }, { width: 1920, height: 1080 },
  { width: 1080, height: 1080 }];
const ctxAt = (frame: number, w = 1080, h = 1920): Ctx => ({ clipId: 'c',
  frame, length: 120, fps: 30,
  canvas: { width: w, height: h, fps: 30, frames: 240 },
  safe: w === 1080 && h === 1920 ? SAFE
    : { top: 80, bottom: 80, left: 100, right: 100 },
  fonts: FONTS, sources: {}, derived: {}, measure: fakeMeasure });

const steps = (n: number, lang: 'en' | 'ar' = 'en') =>
  Array.from({ length: n }, (_, i) => ({ lang,
    text: lang === 'en' ? `Step ${i + 1}` : `خطوة ${i + 1}` }));
const flow = (n: number, lang: 'en' | 'ar' = 'en', extra: object = {}) =>
  resolveProps(flowDiagram, { steps: steps(n, lang), delay: 4,
    stepFrames: 14, ...extra }) as never;

const placeFor = (n: number, cols: number, rtl: boolean, w = 1080,
  h = 1920): Place => placeOf(flow(n, rtl ? 'ar' : 'en', { cols }),
  ctxAt(0, w, h));

const byKey = (nodes: StudioNode[], re: RegExp): StudioNode[] =>
  nodes.filter((n) => re.test(n.key));
const links = (nodes: StudioNode[]): StudioNode[] =>
  (nodes[0] as StudioNode).children as StudioNode[];
const boxes = (nodes: StudioNode[]): Rect[] => byKey(nodes, /^n\d+$/)
  .map((n) => ({ x: n.style?.left as number, y: n.style?.top as number,
    w: n.style?.width as number, h: n.style?.height as number }));
const drawn = (pr: never, f: number, w = 1080, h = 1920): StudioNode[] =>
  flowDiagram.render(pr, ctxAt(f, w, h));

const touches = (a: Rect, b: Rect): boolean => a.x < b.x + b.w
  && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('no node overlap', () => {
  it('keeps every pair of boxes apart, for any count, columns, size '
    + 'and direction', () => {
    for (const { width, height } of SIZES) {
      for (const rtl of [false, true]) {
        for (let n = 2; n <= 8; n++) {
          for (let cols = 1; cols <= 4; cols++) {
            const pl = placeFor(n, cols, rtl, width, height);
            const r = layout(pl);
            expect(r).toHaveLength(n);
            r.forEach((a, i) => {
              expect(a.x).toBeGreaterThanOrEqual(pl.box.x - 0.01);
              expect(a.x + a.w).toBeLessThanOrEqual(pl.box.x + pl.box.w
                + 0.01);
              expect(a.y).toBeGreaterThanOrEqual(pl.box.y - 0.01);
              expect(a.y + a.h).toBeLessThanOrEqual(pl.box.y + pl.box.h
                + 0.01);
              r.slice(i + 1).forEach((b) => expect(touches(a, b),
                `${width}x${height} n${n} c${cols} ${rtl}`).toBe(false));
            });
          }
        }
      }
    }
  });

  it('draws the boxes of the component clear of each other too', () => {
    for (const lang of ['en', 'ar'] as const) {
      const r = boxes(drawn(flow(5, lang), 110));
      expect(r).toHaveLength(5);
      r.forEach((a, i) => r.slice(i + 1).forEach((b) =>
        expect(touches(a, b)).toBe(false)));
    }
  });
});

describe('links never cross a label', () => {
  it('run from one box to the next and enter no box', () => {
    for (const rtl of [false, true]) {
      for (let n = 2; n <= 8; n++) {
        for (let cols = 1; cols <= 4; cols++) {
          const r = layout(placeFor(n, cols, rtl));
          const runs = linksOf(r);
          expect(runs).toHaveLength(n - 1);
          runs.forEach((pts, i) => {
            r.forEach((box) => expect(enters(pts, box),
              `n${n} c${cols} link ${i}`).toBe(false));
            const [a, b] = [r[i] as Rect, r[i + 1] as Rect];
            const [s, e] = [pts[0] as Pt, pts[1] as Pt];
            const onEdge = (q: Pt, k: Rect) =>
              q[0] >= k.x - 0.5 && q[0] <= k.x + k.w + 0.5
              && q[1] >= k.y - 0.5 && q[1] <= k.y + k.h + 0.5;
            expect(onEdge(s, a) && onEdge(e, b)).toBe(true);
          });
        }
      }
    }
  });

  it('are the lines the component draws, read back from its nodes', () => {
    const pr = flow(7, 'en', { cols: 3 });
    const r = boxes(drawn(pr, 119));
    const paths = byKey(links(drawn(pr, 119)), /^e\d+$/);
    expect(paths).toHaveLength(6);
    paths.forEach((e) => {
      const m = /^M([\d.]+) ([\d.]+) L([\d.]+) ([\d.]+)$/
        .exec(e.attrs?.d as string) as RegExpExecArray;
      const pts: Pt[] = [[+(m[1] as string), +(m[2] as string)],
        [+(m[3] as string), +(m[4] as string)]];
      r.forEach((box) => expect(enters(pts, box)).toBe(false));
    });
  });

  it('is caught when a run is pushed through a box', () => {
    const r = layout(placeFor(4, 2, false));
    const through = route(r[0] as Rect, r[1] as Rect);
    expect(enters(through, r[0] as Rect)).toBe(false);
    const wrong: Pt[] = [[(r[0] as Rect).x - 5, (r[0] as Rect).y
      + (r[0] as Rect).h / 2], [(r[1] as Rect).x + 5, (r[1] as Rect).y
      + (r[1] as Rect).h / 2]];
    expect(enters(wrong, r[0] as Rect)).toBe(true);
  });

  it('refuses boxes that are not neighbours', () => {
    const r = layout(placeFor(6, 3, false));
    expect(() => route(r[0] as Rect, r[4] as Rect)).toThrow(/one row/);
  });
});

describe('right to left', () => {
  it('mirrors the grid: same rows, columns flipped', () => {
    for (let n = 2; n <= 8; n++) {
      for (let cols = 1; cols <= 4; cols++) {
        const l = layout(placeFor(n, cols, false));
        const a = layout(placeFor(n, cols, true));
        const box = placeFor(n, cols, false).box;
        a.forEach((q, i) => {
          const m = l[i] as Rect;
          expect(q.y).toBeCloseTo(m.y, 6);
          expect(q.w).toBeCloseTo(m.w, 6);
          expect(q.x).toBeCloseTo(2 * box.x + box.w - m.x - m.w, 6);
        });
      }
    }
  });

  it('starts at the right edge, and reads the labels right to left', () => {
    const r = boxes(drawn(flow(5, 'ar'), 110));
    expect((r[0] as Rect).x).toBeGreaterThan((r[1] as Rect).x);
    const pr = flow(5, 'ar');
    const kids = (byKey(drawn(pr, 110), /^n0$/)[0] as StudioNode)
      .children as StudioNode[];
    const label = kids.find((k) => k.key === 'l0') as StudioNode;
    expect(label.dir).toBe('rtl');
    expect(label.style?.textAlign).toBe('right');
    const en = ((byKey(drawn(flow(5), 110), /^n0$/)[0] as StudioNode)
      .children as StudioNode[]).find((k) => k.key === 'l0') as StudioNode;
    expect(en.dir).toBe('ltr');
    expect(en.style?.textAlign).toBe('left');
    const badge = kids.find((k) => k.key === 'bd0') as StudioNode;
    expect(badge.style?.left as number).toBeGreaterThan(
      (r[0] as Rect).w / 2);
  });

  it('puts the column of step i where the snake says', () => {
    expect([0, 1, 2, 3, 4, 5].map((i) => columnOf(i, 3, false)))
      .toEqual([0, 1, 2, 2, 1, 0]);
    expect([0, 1, 2, 3, 4, 5].map((i) => columnOf(i, 3, true)))
      .toEqual([2, 1, 0, 0, 1, 2]);
  });
});

describe('reveal follows the steps', () => {
  const t = { delay: 4, stepFrames: 14, dotFrames: 30 };

  it('starts boxes in step order, each after the one before', () => {
    for (let i = 1; i < 8; i++) {
      expect(nodeStart(t, i)).toBeGreaterThan(nodeStart(t, i - 1));
    }
    expect(endOf(t, 5)).toBe(nodeStart(t, 4) + 8);
  });

  it('shows no box before the one ahead of it is in', () => {
    const pr = flow(6, 'en', { cols: 2 });
    for (let f = 0; f < 120; f++) {
      const op = byKey(drawn(pr, f), /^n\d+$/)
        .map((n) => n.style?.opacity as number);
      op.forEach((o, i) => {
        if (o > 0 && i > 0) expect(op[i - 1], `frame ${f} box ${i}`)
          .toBeGreaterThan(0);
      });
    }
  });

  it('draws a link only after its box is in and ends as the next '
    + 'starts', () => {
    for (let i = 0; i < 5; i++) {
      expect(nodeIn(t, i, nodeStart(t, i) + 8)).toBe(1);
      expect(edgeDraw(t, i, nodeStart(t, i) + 7)).toBe(0);
      expect(edgeDraw(t, i, nodeStart(t, i + 1))).toBe(1);
    }
  });

  it('first shows boxes and links in the order 0, link 0, 1, link 1', () => {
    const pr = flow(5, 'en', { cols: 2 });
    const first = (re: RegExp, key: string): number => {
      for (let f = 0; f < 120; f++) {
        const nodes = re.source.startsWith('^n')
          ? drawn(pr, f) : links(drawn(pr, f));
        const hit = nodes.find((n) => n.key === key);
        if (hit && (hit.style?.opacity as number) > 0) return f;
      }
      return -1;
    };
    const order = [first(/^n/, 'n0'), first(/^e/, 'e0'), first(/^n/, 'n1'),
      first(/^e/, 'e1'), first(/^n/, 'n2'), first(/^e/, 'e2'),
      first(/^n/, 'n3'), first(/^e/, 'e3'), first(/^n/, 'n4')];
    expect(order.every((f) => f >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(new Set(order).size).toBe(order.length);
  });

  it('puts dots only on links that are fully drawn', () => {
    for (let i = 0; i < 4; i++) {
      expect(dotAt(t, i, 0, 2, nodeStart(t, i + 1) - 1)).toBeNull();
      const u = dotAt(t, i, 0, 2, nodeStart(t, i + 1) + 10) as number;
      expect(u).toBeGreaterThanOrEqual(0);
      expect(u).toBeLessThan(1);
    }
    const pr = flow(5, 'en');
    for (let f = 0; f < 120; f++) {
      byKey(links(drawn(pr, f)), /^d\d+-\d+$/).forEach((d) => {
        const i = +(/^d(\d+)-/.exec(d.key) as RegExpExecArray)[1]!;
        if ((d.style?.opacity as number) > 0) {
          expect(f, `dot ${d.key}`).toBeGreaterThanOrEqual(
            nodeStart(t, i + 1));
        }
      });
    }
  });

  it('moves the dots along the link and keeps them on it', () => {
    const pr = flow(3, 'en', { cols: 1, dots: 1 });
    const r = boxes(drawn(pr, 0));
    const run = route(r[0] as Rect, r[1] as Rect);
    let prev = -1;
    for (let f = 40; f < 70; f++) {
      const d = byKey(links(drawn(pr, f)), /^d0-0$/)[0] as StudioNode;
      const [cx, cy] = [d.attrs?.cx as number, d.attrs?.cy as number];
      expect(cx).toBeCloseTo((run[0] as Pt)[0], 3);
      expect(cy).toBeGreaterThanOrEqual((run[0] as Pt)[1] - 0.01);
      expect(cy).toBeLessThanOrEqual((run[1] as Pt)[1] + 0.01);
      if (f > 40 && cy > prev) prev = cy;
    }
    expect(prev).toBeGreaterThan((run[0] as Pt)[1]);
  });
});

describe('legibility while a box comes in', () => {
  it('is solid from the frame after it starts, so a label never sits '
    + 'on a half-faded box', () => {
    const pr = flow(5, 'en', { delay: 4, stepFrames: 14 });
    for (let i = 0; i < 5; i++) {
      const start = nodeStart({ delay: 4, stepFrames: 14, dotFrames: 30 },
        i);
      const at = (f: number) => (byKey(drawn(pr, f), /^n\d+$/)[i]
        ?.style?.opacity as number);
      expect(at(start)).toBe(0);
      expect(at(start + 1)).toBe(1);
    }
  });
});

describe('geometry and determinism', () => {
  it('cuts a run to a share of its length', () => {
    const pts: Pt[] = [[0, 0], [100, 0]];
    expect(pointAt(pts, 0.25)).toEqual([25, 0]);
    expect(pointAt(pts, 2)).toEqual([100, 0]);
    expect(dOf(pts, 0.5)).toBe('M0 0 L50 0');
  });

  it('gives byte-identical frames for the same input', () => {
    const a = JSON.stringify(drawn(flow(5, 'ar'), 57));
    expect(JSON.stringify(drawn(flow(5, 'ar'), 57))).toBe(a);
  });

  it('has the family shape: one component, cases for both scripts', () => {
    expect(family.id).toBe('diagram');
    expect(family.components.map((c) => c.meta.id))
      .toEqual(['flow-diagram']);
    expect(family.cases.map((c) => c.name)).toEqual(
      expect.arrayContaining(['flow diagram en', 'flow diagram ar']));
    for (const c of family.cases) {
      const props = resolveProps(flowDiagram, c.props) as never;
      expect(flowDiagram.check?.(props, { fps: 30, clipFrames: c.length,
        canvas: ctxAt(0).canvas, safe: SAFE })).toEqual([]);
    }
  });
});

describe('refusals name the property', () => {
  const env = { fps: 30, canvas: ctxAt(0).canvas, safe: SAFE,
    clipFrames: 120 };
  const check = (pr: never, e = env) =>
    flowDiagram.check?.(pr, e) as string[];

  it('refuses one step, and counts no ceiling of its own', () => {
    expect(check(flow(1))[0]).toMatch(/property "steps".*2 steps or more/);
    expect(check(flow(9)).join()).not.toMatch(/a flow takes/);
  });

  it('refuses two languages; a long label is for the measuring pass', () => {
    const mixed = resolveProps(flowDiagram, { steps: [
      { text: 'One', lang: 'en' }, { text: 'اثنان', lang: 'ar' }] }) as never;
    expect(check(mixed).join()).toMatch(/mix no languages/);
    const long = resolveProps(flowDiagram, { steps: [
      { text: 'x'.repeat(31), lang: 'en' },
      { text: 'Two', lang: 'en' }] }) as never;
    expect(check(long).join()).not.toMatch(/letters/);
  });

  it('refuses a flow that is not drawn before the clip ends', () => {
    const slow = flow(8, 'en', { stepFrames: 20 });
    expect(check(slow).join()).toMatch(/property "stepFrames".*frame 152/);
  });

  it('refuses a box too small for its label', () => {
    const tight = { ...env, safe: { ...SAFE, top: 700, bottom: 1000 } };
    expect(check(flow(6, 'en', { cols: 1 }), tight).join())
      .toMatch(/property "cols"/);
    expect(crowded(placeFor(8, 2, false))).toEqual([]);
  });
});
