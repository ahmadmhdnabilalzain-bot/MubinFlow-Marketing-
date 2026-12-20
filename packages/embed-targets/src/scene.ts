import type { EmbedScene } from "./types";

const SAFE_CSS = /^[a-z0-9#(),.%\s-]+$/i;
const UNIFORM = /^u_[a-z0-9_]+$/;
const RESERVED = new Set(["u_res", "u_t", "u_m"]);

/** Checks a scene before it goes into code; throws on the first fault. */
export function validateScene(s: EmbedScene): EmbedScene {
  if (typeof s.name !== "string") throw new Error("name must be text");
  if (!s.fs.startsWith("#version 300 es")) {
    throw new Error("fs must start with #version 300 es");
  }
  if (!SAFE_CSS.test(s.fallback)) {
    throw new Error("fallback may hold only colours and gradients");
  }
  for (const [n, v] of Object.entries(s.u)) {
    if (!UNIFORM.test(n) || RESERVED.has(n)) {
      throw new Error(`uniform name ${n} is not allowed`);
    }
    if (v.length < 1 || v.length > 4 || !v.every(Number.isFinite)) {
      throw new Error(`uniform ${n} needs one to four finite numbers`);
    }
  }
  for (const k of ["loop", "speed", "still"] as const) {
    if (!Number.isFinite(s[k]) || (k === "loop" && s[k] <= 0)) {
      throw new Error(`${k} must be a finite number above zero`);
    }
  }
  return s;
}

/** A scene as the text that goes inside a script: `<` is escaped so no
 * shader can close the tag. */
export const sceneLiteral = (s: EmbedScene, indent = 0): string =>
  JSON.stringify({ fs: s.fs, fallback: s.fallback, loop: s.loop,
    speed: s.speed, still: s.still, u: s.u }, null, indent)
    .replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

/** Our own warm sand-and-teal wave, for tests and the live run. */
export const DUNE_SCENE: EmbedScene = {
  name: "Dune wave",
  fs: `#version 300 es
precision mediump float;
uniform vec2 u_res; uniform float u_t; uniform vec2 u_m;
uniform vec3 u_a; uniform vec3 u_b;
out vec4 o;
void main() {
  vec2 q = gl_FragCoord.xy / u_res;
  float w = sin(q.x * 7.0 + u_t) * 0.5 + 0.5;
  w += sin(q.y * 5.0 - u_t * 2.0 + q.x * 3.0) * 0.25;
  float d = length(q - u_m);
  o = vec4(mix(u_a, u_b, clamp(w * 0.7 + 0.3 - d * 0.3, 0.0, 1.0)), 1.0);
}`,
  fallback: "linear-gradient(160deg, #e9d3a6, #1f7a7a)",
  loop: 8, speed: 1, still: 1.5,
  u: { u_a: [0.91, 0.83, 0.65], u_b: [0.12, 0.48, 0.48] },
};
