// The GLSL ES 3.00 contract every authored pass is built on (written
// for this package). The model writes only the body of
// `vec3 shade(vec2 p)` plus helpers; this file adds the version line,
// precision, the uniforms (including one per control the maker asked
// for), a few noise helpers and `main`, so the output always has the
// one output colour and the loop the video path needs.
import type { AssembledPass, Pass, ShaderControl } from "./types";

export const LOOP_SECONDS = 12;
export const COLOUR_COUNT = 5;
export const MAX_PASSES = 3;
/** Uniform names the contract owns; a control may not take them. */
export const RESERVED = ["a", "res", "c", "i", "prev"];
export const CONTROL_KEY = /^[a-z][a-z0-9]{0,15}$/;
export const VERTEX = `#version 300 es
in vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`;

const COMMON = `const float TAU=6.2831853;
float hs(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5);}
float vn(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),
mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);
p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 lp(float r){return r*vec2(cos(u_a),sin(u_a));}
vec3 ramp(float t){t=clamp(t,0.,1.)*4.;
vec3 c=mix(u_c[0],u_c[1],smoothstep(0.,1.,t));
c=mix(c,u_c[2],smoothstep(1.,2.,t));
c=mix(c,u_c[3],smoothstep(2.,3.,t));
return mix(c,u_c[4],smoothstep(3.,4.,t));}
vec2 UV;
`;

const PREV = `uniform highp sampler2D u_prev;
vec3 prev(vec2 q){return texture(u_prev,q).rgb;}
`;

const MAIN = `
void main(){vec2 fc=gl_FragCoord.xy;UV=fc/u_res;
vec3 c=shade((fc*2.-u_res)/u_res.y);
c+=(hs(fc)-.5)/255.;
o=vec4(clamp(c,0.,1.),1.);}
`;

export const controlUniform = (c: ShaderControl): string => `u_${c.key}`;

/** The text in front of a pass body. */
export function header(controls: ShaderControl[], pass: number): string {
  const own = controls.map((c) => `uniform float ${controlUniform(c)};`);
  return `#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform float u_i;
uniform vec3 u_c[${COLOUR_COUNT}];
${own.join("")}
out vec4 o;
` + COMMON + (pass > 0 ? PREV : "");
}

const count = (s: string): number => s.split("\n").length - 1;

export function assemble(passes: Pass[], controls: ShaderControl[])
  : AssembledPass[] {
  return passes.map((p, i) => {
    const head = header(controls, i);
    return { name: p.name, source: head + p.body + "\n" + MAIN,
      headerLines: count(head) };
  });
}

/** Point a compile log's line numbers at the model's own lines. */
export function logForBody(log: string, headerLines: number): string {
  return log.replace(/ERROR:\s*(\d+):(\d+)/g, (_m, _s, line) =>
    `ERROR: line ${Math.max(1, Number(line) - headerLines)}`);
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

/** The library palette, dark to light: night sand to bright gold. */
export const DEFAULT_COLOURS = ["#1a1410", "#4a3320", "#9a6a30",
  "#d9a441", "#fbe7b0"] as const;
