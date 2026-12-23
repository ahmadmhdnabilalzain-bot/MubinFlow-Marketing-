// Shared parts of the live retro backgrounds. Every picture is a pure
// function of one loop angle (0..2pi over LOOP_SECONDS, the shader
// library's clock), so a background repeats with no seam and a still
// frame is just the same function at one fixed angle.
import {
  COLOUR_COUNT, LOOP_SECONDS, VERTEX,
} from "../../../../shader-library/src/glsl";
import { hexToRgb } from "../../../../brand-kit/src/colour";

export { COLOUR_COUNT, LOOP_SECONDS, VERTEX };
export const TAU = Math.PI * 2;
export type RetroKind = "crt" | "radar" | "glyphs" | "dither";
export const RETRO_KINDS: readonly RetroKind[] =
  ["crt", "radar", "glyphs", "dither"];
// The still tier shows this moment of the loop.
export const POSTER_PHASE = TAU * 0.25;

export const clamp = (v: number, lo: number, hi: number): number =>
  Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;

// Seconds since the start -> the loop angle, always in [0, 2pi).
export function phaseAt(seconds: number): number {
  if (!Number.isFinite(seconds)) return 0;
  const s = ((seconds % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;
  return (s / LOOP_SECONDS) * TAU;
}

export type Palette = [string, string, string, string, string];
// Dark ink to bright phosphor; colour 4 is the one hot accent.
export const PALETTES: Record<RetroKind, Palette> = {
  crt: ["#06130d", "#0d3a26", "#1f8a56", "#7be0a4", "#e8ffd9"],
  radar: ["#03100f", "#08302d", "#0f6f66", "#3fd0b8", "#f4b860"],
  // Glyph columns stay grey and paper white: no neon, no green rain.
  glyphs: ["#0d0f11", "#22252a", "#4a4e54", "#989da3", "#eceeef"],
  dither: ["#120d08", "#3d2a14", "#a46a28", "#e9b45f", "#fff1d0"],
};

export const rgb = (hex: string): [number, number, number] =>
  hexToRgb(hex).map((v) => v / 255) as [number, number, number];

export function paletteOf(colours: readonly string[] | undefined,
  kind: RetroKind): Palette {
  const base = PALETTES[kind];
  if (!colours || colours.length !== COLOUR_COUNT) return base;
  const ok = colours.every((c) => /^#[0-9a-f]{6}$/i.test(c));
  return ok ? (colours as unknown as Palette) : base;
}

// The head every fragment shares: the library's uniform names, the
// hash, the colour ramp, plus u_p (a centre) and u_cell (pixel size).
export const HEAD = `#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform vec2 u_p;
uniform float u_i;uniform float u_x;uniform float u_cell;
uniform vec3 u_c[${COLOUR_COUNT}];
out vec4 o;
const float TAU=6.2831853;
float hs(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5);}
vec3 ramp(float t){t=clamp(t,0.,1.)*4.;
vec3 c=mix(u_c[0],u_c[1],smoothstep(0.,1.,t));
c=mix(c,u_c[2],smoothstep(1.,2.,t));
c=mix(c,u_c[3],smoothstep(2.,3.,t));
return mix(c,u_c[4],smoothstep(3.,4.,t));}
`;

export interface RetroSettings {
  kind: RetroKind;
  colours: Palette;
  intensity: number;   // 0..1, how strong the picture is
  x: number;           // 0..1, the one slider of each kind
  cell: number;        // pixel size of a glyph, dither pixel or line
  centre: [number, number];  // 0..1, where the radar sits
}

export type RetroWant = Partial<Omit<RetroSettings, "colours">> &
  { kind: RetroKind; colours?: readonly string[] };

export function settingsOf(w: RetroWant): RetroSettings {
  const kind = RETRO_KINDS.includes(w.kind) ? w.kind : "crt";
  const c = w.centre ?? [0.5, 0.5];
  return {
    kind, colours: paletteOf(w.colours, kind),
    intensity: clamp(w.intensity ?? 0.8, 0, 1),
    x: clamp(w.x ?? 0.5, 0, 1),
    cell: clamp(w.cell ?? (kind === "glyphs" ? 18 : 3), 2, 48),
    centre: [clamp(c[0], 0, 1), clamp(c[1], 0, 1)],
  };
}
