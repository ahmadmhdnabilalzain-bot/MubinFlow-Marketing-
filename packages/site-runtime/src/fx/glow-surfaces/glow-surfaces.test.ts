import { describe, expect, it } from "vitest";
import {
  STILL_ANGLE, STILL_GLARE, STILL_SPOT, beamAngle, beamCss, beamPoint,
  blend, contrast, entryEdge, fitRadii, glareVars, glowAlphas, glowCss,
  mountBeam, mountGlare, mountSpotlight, perimeter, roundedRectPath,
  safeAlpha, spotlightPoint, spotlightVars, type Rgb,
} from "./index";
import type { Env } from "../../capabilities";

const env = (o: Partial<Env> = {}): Env => ({ reducedMotion: false,
  coarsePointer: false, saveData: false, webgl: true, lowMemory: false,
  width: 1440, dpr: 1, ...o });
const box = { left: 100, top: 50, width: 400, height: 200 };

// Minimal element double: style, dataset, listeners.
function fake() {
  const props = new Map<string, string>();
  const on = new Map<string, (e: any) => void>();
  const el: any = {
    dataset: {} as Record<string, string>, offsetWidth: 0,
    style: { setProperty: (k: string, v: string) => props.set(k, v),
      removeProperty: (k: string) => props.delete(k) },
    addEventListener: (t: string, f: any) => on.set(t, f),
    removeEventListener: (t: string) => on.delete(t),
    getBoundingClientRect: () => box,
  };
  return { el: el as HTMLElement, props, on };
}

describe("spotlight writes CSS variables from pointer events", () => {
  it("maps the pointer to percentages and holds them in the box", () => {
    expect(spotlightPoint({ x: 300, y: 150 }, box)).toEqual({ x: 50, y: 50 });
    expect(spotlightPoint({ x: -900, y: 9999 }, box)).toEqual({ x: 0, y: 100 });
    expect(spotlightPoint({ x: 1, y: 1 }, { ...box, width: 0 }))
      .toEqual(STILL_SPOT);
    expect(spotlightVars({ x: 12.34, y: 5 }, true)["--spot-x"]).toBe("12.3%");
  });
  it("live: pointermove sets the vars, leave switches the light off", () => {
    const { el, props, on } = fake();
    const s = mountSpotlight(el, env());
    expect(s.live).toBe(true);
    on.get("pointermove")!({ clientX: 200, clientY: 100,
      pointerType: "mouse" });
    expect(props.get("--spot-x")).toBe("25.0%");
    expect(props.get("--spot-y")).toBe("25.0%");
    expect(props.get("--spot-on")).toBe("1");
    on.get("pointerleave")!({});
    expect(props.get("--spot-on")).toBe("0");
    s.dispose();
    expect(props.size).toBe(0);
    expect(on.size).toBe(0);
  });
  it("ignores touch pointers", () => {
    const { el, props, on } = fake();
    mountSpotlight(el, env());
    on.get("pointermove")!({ clientX: 200, clientY: 100,
      pointerType: "touch" });
    expect(props.get("--spot-on")).toBe("0");
  });
  it("reduced motion: one still light, no listeners", () => {
    const { el, props, on } = fake();
    const s = mountSpotlight(el, env({ reducedMotion: true }));
    expect(s.live).toBe(false);
    expect(on.size).toBe(0);
    expect(props.get("--spot-x")).toBe("30.0%");
    expect(props.get("--spot-on")).toBe("1");
  });
});

describe("border light follows any radius", () => {
  const round = { tl: 24, tr: 24, br: 24, bl: 24 };
  const odd = { tl: 4, tr: 40, br: 0, bl: 18 };
  const near = (a: { x: number; y: number }, x: number, y: number) =>
    Math.hypot(a.x - x, a.y - y) < 0.5;
  it("fits radii the way CSS does when they are too big", () => {
    const r = fitRadii(100, 100, { tl: 80, tr: 80, br: 80, bl: 80 });
    expect(r.tl + r.tr).toBeCloseTo(100);
    expect(fitRadii(100, 100, round)).toEqual(round);
  });
  it("walks the outline for square, round and uneven corners", () => {
    const sq = { tl: 0, tr: 0, br: 0, bl: 0 };
    expect(perimeter(100, 50, sq)).toBe(300);
    expect(near(beamPoint(100, 50, sq, 0), 0, 0)).toBe(true);
    expect(near(beamPoint(100, 50, sq, 1 / 3), 100, 0)).toBe(true);
    expect(near(beamPoint(100, 50, sq, 0.5), 100, 50)).toBe(true);
    for (const r of [round, odd, { tl: 999, tr: 0, br: 0, bl: 0 }]) {
      for (let i = 0; i <= 40; i++) {
        const p = beamPoint(200, 120, r, i / 40);
        expect(p.x).toBeGreaterThanOrEqual(-0.01);
        expect(p.x).toBeLessThanOrEqual(200.01);
        expect(p.y).toBeGreaterThanOrEqual(-0.01);
        expect(p.y).toBeLessThanOrEqual(120.01);
      }
    }
  });
  it("a point on a round corner sits on the corner arc", () => {
    // 24 px radius at the top-right: centre (176, 24).
    const t = (200 - 48) / perimeter(200, 120, round) +
      (Math.PI / 2 * 24 / 2) / perimeter(200, 120, round);
    const p = beamPoint(200, 120, round, t);
    expect(Math.hypot(p.x - 176, p.y - 24)).toBeCloseTo(24, 1);
  });
  it("path text matches the radii", () => {
    const d = roundedRectPath(200, 120, odd);
    expect(d.startsWith("M 4 0 H 160")).toBe(true);
    expect(d).toContain("A 40 40 0 0 1 200 40");
    expect(d.endsWith("Z")).toBe(true);
  });
  it("the stylesheet cuts the light to the border and inherits radius", () => {
    const css = beamCss({ selector: ".card", seconds: 5 });
    expect(css).toContain("border-radius:inherit");
    expect(css).toContain("mask-composite:exclude");
    expect(css).toContain("conic-gradient(from var(--beam-angle)");
    expect(css).toContain("animation:beam-turn 5s linear infinite");
  });
});

describe("reduced motion freezes the light at one still position", () => {
  it("beam: angle is the still angle at any time", () => {
    expect(beamAngle(0, 6, true)).toBe(STILL_ANGLE);
    expect(beamAngle(4321, 6, true)).toBe(STILL_ANGLE);
    expect(beamAngle(3000, 6, false)).toBe(180);
    expect(beamAngle(6000, 6, false)).toBe(0);
  });
  it("beam: the animation is only inside a no-preference query", () => {
    const css = beamCss({ selector: ".c" });
    const at = css.indexOf("animation:");
    const q = css.indexOf("@media (prefers-reduced-motion:no-preference)");
    expect(q).toBeGreaterThan(-1);
    expect(at).toBeGreaterThan(q);
    expect(css.slice(0, q)).not.toContain("animation:");
    const m = fake();
    const s = mountBeam(m.el, env({ reducedMotion: true }));
    expect(s.live).toBe(false);
    expect(m.el.dataset.beam).toBe("still");
    expect(m.props.get("--beam-angle")).toBe("45deg");
  });
  it("glare: still values are fixed and no listeners are added", () => {
    const m = fake();
    const s = mountGlare(m.el, env({ reducedMotion: true }));
    expect(s.live).toBe(false);
    expect(m.on.size).toBe(0);
    for (const k of Object.keys(STILL_GLARE)) {
      expect(m.props.get(k)).toBe((STILL_GLARE as any)[k]);
    }
  });
  it("coarse pointers also get the still light", () => {
    const m = fake();
    expect(mountGlare(m.el, env({ coarsePointer: true })).live).toBe(false);
  });
});

describe("glare is direction aware", () => {
  it("finds the entry edge", () => {
    expect(entryEdge({ x: 101, y: 150 }, box)).toBe("left");
    expect(entryEdge({ x: 499, y: 150 }, box)).toBe("right");
    expect(entryEdge({ x: 300, y: 51 }, box)).toBe("top");
    expect(entryEdge({ x: 300, y: 249 }, box)).toBe("bottom");
  });
  it("sets the sweep away from that edge, then writes vars live", () => {
    expect(glareVars("left", true)["--glare-angle"]).toBe("90deg");
    const m = fake();
    mountGlare(m.el, env());
    m.on.get("pointerenter")!({ clientX: 499, clientY: 150,
      pointerType: "mouse" });
    expect(m.props.get("--glare-angle")).toBe("270deg");
    expect(m.props.get("--glare-from")).toBe("130%");
    m.on.get("pointerleave")!({});
    expect(m.props.get("--glare-on")).toBe("0");
  });
});

describe("contrast holds in dark and light", () => {
  const dark = { text: [236, 238, 242] as Rgb, base: [16, 18, 24] as Rgb,
    glow: [201, 164, 92] as Rgb, want: 0.9 };
  const light = { text: [22, 26, 34] as Rgb, base: [236, 238, 242] as Rgb,
    glow: [120, 90, 20] as Rgb, want: 0.9 };
  it("ratio maths is right", () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 1);
  });
  for (const [name, t] of [["dark", dark], ["light", light]] as const) {
    it(`${name}: text on the glow peak stays at 4.5 or more`, () => {
      const a = glowAlphas(t);
      expect(contrast(t.text, blend(t.base, t.glow, a.spot)))
        .toBeGreaterThanOrEqual(4.5);
      expect(a.glare).toBeLessThanOrEqual(a.spot);
      const greedy = contrast(t.text, blend(t.base, t.glow, t.want!));
      expect(greedy).toBeLessThan(4.5);
      expect(a.spot).toBeLessThan(t.want!);
    });
  }
  it("a base that already fails gets no glow", () => {
    expect(safeAlpha([120, 120, 120], [128, 128, 128], [255, 255, 255], 0.3))
      .toBe(0);
  });
  it("the css carries the capped alpha and stays in the box", () => {
    const css = glowCss(".card", { ...dark, want: 0.28 });
    expect(css).toContain('[data-glow="spotlight"]::before');
    expect(css).toContain("var(--spot-x) var(--spot-y)");
    expect(css).toContain('[data-glow="glare"]::before');
    expect(css).toContain("@property --glare-from");
    for (const line of css.split("\n")) expect(line.length).toBeGreaterThan(0);
  });
});
