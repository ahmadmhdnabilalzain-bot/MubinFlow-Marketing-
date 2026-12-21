// Height fog: thick near the ground and thin higher up, the way dust
// sits low over a desert road or a creek at dawn. The amount along one
// view ray has a closed form, so it costs one exp per pixel. The same
// maths is written twice, once here for tests and once in GLSL, and
// the browser test holds the GPU to the CPU.
export type Rgb = [number, number, number];

export interface FogOptions {
  // Linear colour of the haze.
  colour: Rgb;
  // Thickness at the base height, per world unit.
  density: number;
  // How fast it thins going up, per world unit.
  falloff: number;
  // The height where the density equals `density`.
  base: number;
  // Distance given to sky pixels, which have no surface.
  skyDistance: number;
}

// A warm sand haze, the default for a UAE morning.
export const FOG_DEFAULT: FogOptions = {
  colour: [0.62, 0.5, 0.38], density: 0.045, falloff: 0.35, base: 0,
  skyDistance: 60,
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

// Fill gaps from the default and keep every number in a safe range.
export function fogOptions(over: Partial<FogOptions> = {}): FogOptions {
  const o = { ...FOG_DEFAULT, ...over };
  return {
    colour: o.colour.map((c) => clamp(c, 0, 4)) as Rgb,
    density: clamp(o.density, 0, 2),
    falloff: clamp(o.falloff, 0.01, 4),
    base: Number.isFinite(o.base) ? o.base : 0,
    skyDistance: clamp(o.skyDistance, 1, 500),
  };
}

// 0 for clear air, towards 1 for solid haze. `camY` is the eye height,
// `dirY` the vertical part of the unit view ray, `dist` how far the
// ray travels before it meets a surface.
export function fogAmount(camY: number, dirY: number, dist: number,
  o: FogOptions): number {
  const b = o.falloff;
  const k = o.density * Math.exp(Math.min(-b * (camY - o.base), 30));
  const bd = b * dirY;
  const t = Math.abs(bd) < 1e-4 ? dist : (1 - Math.exp(-bd * dist)) / bd;
  return clamp(1 - Math.exp(-k * t), 0, 1);
}

// The same function for the composite shader.
export const FOG_GLSL = /* glsl */ `
uniform vec3 uFogColour;
uniform float uFogDensity, uFogFalloff, uFogBase, uFogSky;
float fogAmount(float camY, float dirY, float dist) {
  float b = uFogFalloff;
  float k = uFogDensity * exp(min(-b * (camY - uFogBase), 30.0));
  float bd = b * dirY;
  float t = abs(bd) < 1e-4 ? dist : (1.0 - exp(-bd * dist)) / bd;
  return clamp(1.0 - exp(-k * t), 0.0, 1.0);
}
`;
