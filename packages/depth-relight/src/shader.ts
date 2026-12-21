// The relight as one WebGL2 fragment shader: the same parallax walk,
// normals, light, window panes and shadow march as shade.ts and
// parallax.ts, written in GLSL. Keep the two in step: the browser
// test compares their pictures.
import { LAYERS } from "./parallax";
import {
  STEPS, WINDOW_PLANE, resolve, toLight, triAxis, triCosines,
} from "./shade";
import type { Light, Settings } from "./types";

export const MAX_LIGHTS = 3;

export const VERTEX = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

export const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform sampler2D uDepth;
uniform vec2 uSize;
uniform vec2 uDepthSize;
uniform vec2 uPointer;
uniform float uHs, uStrength, uFocus, uBump, uReach, uSoft, uAmbient;
uniform float uAspect;
uniform int uCount;
uniform int uKind[${MAX_LIGHTS}];
uniform vec3 uPos[${MAX_LIGHTS}];
uniform vec3 uCol[${MAX_LIGHTS}];
uniform vec4 uPar[${MAX_LIGHTS}];
uniform vec3 uAxis[${MAX_LIGHTS}];
out vec4 outColour;

float dep(vec2 q) { return texture(uDepth, q).r; }

vec2 layerUv(vec2 uv, float layer) {
  return uv - uPointer * uStrength * (layer - uFocus);
}

vec2 parallax(vec2 uv) {
  float prev = 1.0, gap = 0.0;
  for (int i = 0; i < ${LAYERS}; i++) {
    float layer = 1.0 - float(i) / ${(LAYERS - 1).toFixed(1)};
    vec2 p = layerUv(uv, layer);
    float over = dep(p) - layer;
    if (over >= 0.0) {
      if (i == 0) return p;
      return layerUv(uv, prev + (layer - prev) * gap / (gap + over));
    }
    prev = layer; gap = -over;
  }
  return layerUv(uv, 0.0);
}

vec3 normalAt(vec2 uv) {
  float gain = uHs * uBump * uDepthSize.x / 2.0;
  vec2 du = vec2(1.0 / uDepthSize.x, 0.0);
  vec2 dv = vec2(0.0, 1.0 / uDepthSize.y);
  float gx = (dep(uv + du) - dep(uv - du)) * gain;
  float gy = (dep(uv + dv) - dep(uv - dv)) * gain;
  return normalize(vec3(-gx, -gy, 1.0));
}

float bars(float f, float bar) {
  float edge = min(f, 1.0 - f), half_ = bar * 0.5;
  return smoothstep(half_ - 0.02, half_ + 0.02, edge);
}

float windowMask(vec3 dir, vec2 uv, float h, vec4 par) {
  if (par.z <= 0.0) return 1.0;
  float t = (${WINDOW_PLANE.toFixed(4)} - h) / dir.z;
  float u = uv.x + dir.x * t, v = uv.y + dir.y * t / uAspect;
  return bars(fract(u * par.x), par.z) * bars(fract(v * par.y), par.z);
}

float shadowAt(vec2 uv, float h0, vec3 dir) {
  float hl = length(dir.xy);
  if (hl < 1e-4) return 1.0;
  vec2 hd = dir.xy / hl;
  float slope = dir.z / hl, band = max(uSoft * uHs, 1e-4), vis = 1.0;
  for (int i = 1; i <= ${STEPS}; i++) {
    float t = uReach * float(i) / ${STEPS.toFixed(1)};
    vec2 q = vec2(uv.x + hd.x * t, uv.y + hd.y * t / uAspect);
    if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) break;
    float ground = dep(q) * uHs;
    vis = min(vis, clamp(1.0 + (h0 + slope * t - ground) / band, 0.0, 1.0));
  }
  return vis;
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uSize.x, 1.0 - gl_FragCoord.y / uSize.y);
  vec2 p = parallax(uv);
  vec4 c = texture(uImage, p);
  vec3 n = normalAt(p);
  float h = dep(p) * uHs;
  vec3 sum = vec3(uAmbient);
  for (int i = 0; i < ${MAX_LIGHTS}; i++) {
    if (i >= uCount) break;
    vec3 dir = uPos[i];
    float dist = 0.0;
    if (uKind[i] != 1) {
      vec3 v = uPos[i] - vec3(p.x, p.y * uAspect, h);
      dist = length(v); dir = v / dist;
    }
    float facing = max(dot(n, dir), 0.0);
    if (facing == 0.0) continue;
    float reach = uKind[i] == 1 ? windowMask(dir, p, h, uPar[i])
      : 1.0 / (1.0 + pow(dist / uPar[i].x, 2.0));
    if (uKind[i] == 2)
      reach *= smoothstep(uPar[i].y, uPar[i].z, -dot(dir, uAxis[i]));
    sum += uCol[i] * (facing * reach * shadowAt(p, h, dir));
  }
  outColour = vec4(clamp(c.rgb * sum, 0.0, 1.0), c.a);
}`;

export type Packed = { count: number; kind: Int32Array;
  pos: Float32Array; col: Float32Array; par: Float32Array;
  axis: Float32Array };

/** The lights as the flat arrays the shader's uniforms take. A point's
 * position is in picture space; a window's is its unit ray direction;
 * a tri light has a position, its cone axis and the cone's cosines. */
export function packLights(lights: readonly Light[], aspect: number):
Packed {
  const used = lights.slice(0, MAX_LIGHTS);
  const out: Packed = { count: used.length,
    kind: new Int32Array(MAX_LIGHTS), pos: new Float32Array(MAX_LIGHTS * 3),
    col: new Float32Array(MAX_LIGHTS * 3),
    par: new Float32Array(MAX_LIGHTS * 4),
    axis: new Float32Array(MAX_LIGHTS * 3) };
  used.forEach((l, i) => {
    out.kind[i] = l.kind === "point" ? 0 : l.kind === "window" ? 1 : 2;
    const at = l.kind !== "window" ? [l.x, l.y * aspect, l.z]
      : toLight(l, [0, 0, 0], aspect).dir;
    out.pos.set(at, i * 3);
    out.col.set(l.colour.map((c) => c * l.intensity), i * 3);
    if (l.kind === "window") out.par.set([l.cols, l.rows, l.bar, 0], i * 4);
    else if (l.kind === "point") out.par.set([l.radius, 0, 0, 0], i * 4);
    else {
      out.par.set([l.radius, ...triCosines(l), 0], i * 4);
      out.axis.set(triAxis(l, aspect), i * 3);
    }
  });
  return out;
}

export const settingsUniforms = (s: Settings) => {
  const k = resolve(s);
  return { uHs: k.heightScale, uStrength: k.strength, uFocus: k.focus,
    uBump: k.bump, uReach: k.reach, uSoft: k.soft, uAmbient: k.ambient };
};
