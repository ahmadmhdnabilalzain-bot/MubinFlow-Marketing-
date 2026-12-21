// The light model, one definition: normals from relief, point and
// window light, and a shadow marched across the depth map. shader.ts
// repeats these formulas line for line in GLSL; the browser test holds
// the two together.
import { clamp, depthAt, smoothstep } from "./field";
import type {
  Colour, DepthMap, Light, Settings, TriLight, Uv, Vec3, WindowLight,
} from "./types";

export type Resolved = Required<Settings>;
export const DEFAULTS: Resolved = { heightScale: 0.12, strength: 0.05,
  focus: 0.5, bump: 1, reach: 0.4, soft: 0.25, ambient: 0.3 };
export const STEPS = 16;
export const WINDOW_PLANE = 0.75;
export const resolve = (s: Settings): Resolved => ({ ...DEFAULTS, ...s });

const dot = (a: Vec3, b: Vec3): number =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** The surface normal at a position, from the slope of the depth. */
export function normalAt(d: DepthMap, uv: Uv, s: Settings): Vec3 {
  const k = resolve(s), du = 1 / d.width, dv = 1 / d.height;
  const gain = k.heightScale * k.bump * d.width / 2;
  const gx = (depthAt(d, uv[0] + du, uv[1])
    - depthAt(d, uv[0] - du, uv[1])) * gain;
  const gy = (depthAt(d, uv[0], uv[1] + dv)
    - depthAt(d, uv[0], uv[1] - dv)) * gain;
  return unit([-gx, -gy, 1]);
}

/** Unit vector from a surface point to the light, and the distance. */
export function toLight(l: Light, p: Vec3, aspect: number):
{ dir: Vec3; dist: number } {
  if (l.kind !== "window") {
    const v: Vec3 = [l.x - p[0], l.y * aspect - p[1], l.z - p[2]];
    return { dir: unit(v), dist: Math.hypot(...v) };
  }
  const a = l.angle * Math.PI / 180, e = l.elevation * Math.PI / 180;
  return { dir: [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e),
    Math.sin(e)], dist: 0 };
}

/** The inner share of a cone that stays full: never quite the whole
 * angle, so the rim always has a width the shader can step over. */
export const TRI_MIN_EDGE = 0.02;

/** A tri light's unit axis, from the light toward its aim point. */
export function triAxis(l: TriLight, aspect: number): Vec3 {
  return unit([l.aimX - l.x, (l.aimY - l.y) * aspect, -l.z]);
}

/** The cone's cosines: outside the first nothing is lit, inside the
 * second the light is full. */
export function triCosines(l: TriLight): [number, number] {
  const a = Math.max(l.angle, 0.1) * Math.PI / 180;
  const e = Math.min(Math.max(l.edge, TRI_MIN_EDGE), 1);
  return [Math.cos(a), Math.cos(a * (1 - e))];
}

/** How much of a tri light reaches a direction: 0 outside its cone,
 * 1 well inside, a smooth fade across the soft edge. `dir` points from
 * the surface to the light, so the cone is read against its negation. */
export function coneMask(l: TriLight, dir: Vec3, aspect: number):
number {
  const [outer, inner] = triCosines(l);
  return smoothstep(outer, inner, -dot(dir, triAxis(l, aspect)));
}

const bars = (f: number, bar: number): number => {
  const edge = Math.min(f, 1 - f), half = bar / 2;
  return smoothstep(half - 0.02, half + 0.02, edge);
};

/** How much of the window's light gets through to a point at `height`:
 * the ray to the light is followed to the window plane and the panes
 * and bars are read there, so the pattern slides over relief. */
export function windowMask(l: WindowLight, uv: Uv, height: number,
  plane = WINDOW_PLANE, aspect = 1): number {
  if (l.bar <= 0) return 1;
  const { dir } = toLight(l, [0, 0, 0], aspect);
  const t = (plane - height) / dir[2];
  const u = uv[0] + dir[0] * t, v = uv[1] + dir[1] * t / aspect;
  const fu = u * l.cols - Math.floor(u * l.cols);
  const fv = v * l.rows - Math.floor(v * l.rows);
  return bars(fu, l.bar) * bars(fv, l.bar);
}

/** 1 where the light reaches, 0 where the relief blocks it, with a
 * soft edge: a ray is marched from the surface toward the light and
 * compared with the height of the ground under it. */
export function shadowAt(d: DepthMap, uv: Uv, h0: number, dir: Vec3,
  s: Settings): number {
  const k = resolve(s), hl = Math.hypot(dir[0], dir[1]);
  if (hl < 1e-4) return 1;
  const hx = dir[0] / hl, hy = dir[1] / hl, slope = dir[2] / hl;
  const aspect = d.height / d.width, band = Math.max(k.soft * k.heightScale,
    1e-4);
  let vis = 1;
  for (let i = 1; i <= STEPS; i++) {
    const t = k.reach * i / STEPS;
    const qu = uv[0] + hx * t, qv = uv[1] + hy * t / aspect;
    if (qu < 0 || qu > 1 || qv < 0 || qv > 1) break;
    const ground = depthAt(d, qu, qv) * k.heightScale;
    vis = Math.min(vis, clamp(1 + (h0 + slope * t - ground) / band));
  }
  return vis;
}

/** The light one source adds at a position: colour, intensity,
 * facing, falloff or panes, and shadow. */
export function lightAt(d: DepthMap, uv: Uv, n: Vec3, l: Light,
  s: Settings): Colour {
  const k = resolve(s), aspect = d.height / d.width;
  const h = depthAt(d, uv[0], uv[1]) * k.heightScale;
  const { dir, dist } = toLight(l, [uv[0], uv[1] * aspect, h], aspect);
  const facing = Math.max(dot(n, dir), 0);
  if (facing === 0) return [0, 0, 0];
  const fall = (r: number): number => 1 / (1 + (dist / r) ** 2);
  const reach = l.kind === "point" ? fall(l.radius)
    : l.kind === "tri" ? fall(l.radius) * coneMask(l, dir, aspect)
      : windowMask(l, uv, h, WINDOW_PLANE, aspect);
  const a = l.intensity * facing * reach * shadowAt(d, uv, h, dir, s);
  return [l.colour[0] * a, l.colour[1] * a, l.colour[2] * a];
}

/** The cast-shadow map of one light over the depth map's pixels. */
export function shadowMap(d: DepthMap, l: Light, s: Settings):
Float32Array {
  const k = resolve(s), aspect = d.height / d.width;
  const out = new Float32Array(d.width * d.height);
  for (let y = 0; y < d.height; y++)
    for (let x = 0; x < d.width; x++) {
      const uv: Uv = [(x + 0.5) / d.width, (y + 0.5) / d.height];
      const h = d.data[y * d.width + x]! * k.heightScale;
      const { dir } = toLight(l, [uv[0], uv[1] * aspect, h], aspect);
      out[y * d.width + x] = shadowAt(d, uv, h, dir, s);
    }
  return out;
}
