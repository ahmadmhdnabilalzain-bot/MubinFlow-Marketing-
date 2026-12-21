// Ferrofluid: a black glossy pool that grows a lattice of spikes toward
// a magnet (the pointer). Spike height is clamped and eased, so a
// pointer that jumps never makes a spike taller than MAX_SPIKE.
import { clamp, damp } from "../../scenes/math";
import type { Pointer } from "./sim";

export const MAX_SPIKE = 1;
export const CELL = 0.2;
export const MAGNET_RADIUS = 0.75;

/** Target height of a spike whose root is at (x, y). 0 to MAX_SPIKE. */
export function spikeTarget(x: number, y: number, p: Pointer,
  idle = 0.12): number {
  if (!p.active || !Number.isFinite(p.x + p.y)) return clamp(idle, 0, 1);
  const d = Math.hypot(x - p.x, y - p.y);
  const k = clamp(1 - d / MAGNET_RADIUS, 0, 1);
  return clamp(idle + (MAX_SPIKE - idle) * k * k, 0, MAX_SPIKE);
}

/** Ease a strength value toward its target; stays inside 0..1. */
export const easeStrength = (cur: number, target: number,
  dt: number): number =>
  clamp(damp(cur, clamp(target, 0, 1), target > cur ? 9 : 4,
    clamp(dt, 0, 0.05)), 0, 1);

/** Hex lattice roots around a point, as the shader finds them. */
export function nearestRoot(x: number, y: number,
  cell = CELL): [number, number] {
  const sx = x / cell, sy = y / (cell * 0.8660254);
  const row = Math.round(sy), odd = row % 2 !== 0 ? 0.5 : 0;
  const col = Math.round(sx - odd);
  const a: [number, number] = [(col + odd) * cell, row * cell * 0.8660254];
  const r2 = row + (sy > row ? 1 : -1), o2 = r2 % 2 !== 0 ? 0.5 : 0;
  const c2 = Math.round(sx - o2);
  const b: [number, number] = [(c2 + o2) * cell, r2 * cell * 0.8660254];
  const da = Math.hypot(x - a[0], y - a[1]);
  return da <= Math.hypot(x - b[0], y - b[1]) ? a : b;
}

export const ferroFragment = `#version 300 es
precision highp float;
uniform vec2 u_res;uniform float u_a;uniform vec2 u_m;uniform float u_s;
uniform vec3 u_base;uniform vec3 u_mid;uniform vec3 u_hi;uniform vec3 u_acc;
out vec4 o;
const float C=${CELL};const float RH=.8660254;
vec2 root(vec2 p){vec2 s=vec2(p.x/C,p.y/(C*RH));
float r=floor(s.y+.5);float o1=mod(r,2.)*.5;
vec2 a=vec2((floor(s.x-o1+.5)+o1)*C,r*C*RH);
float r2=r+(s.y>r?1.:-1.);float o2=mod(abs(r2),2.)*.5;
vec2 b=vec2((floor(s.x-o2+.5)+o2)*C,r2*C*RH);
return distance(p,a)<=distance(p,b)?a:b;}
float tall(vec2 c){float k=clamp(1.-distance(c,u_m)/${MAGNET_RADIUS},0.,1.);
float idle=.12+.03*sin(u_a*2.+c.x*9.+c.y*7.);
return clamp(idle+(1.-idle)*k*k*u_s,0.,1.);}
void main(){float m=min(u_res.x,u_res.y);
vec2 p=(gl_FragCoord.xy-.5*u_res)/m*2.;
vec2 c=root(p);vec2 d=p-c;float r=length(d);
float h=tall(c);float rs=C*.5*(.55+.45*h);
float cone=clamp(1.-r/rs,0.,1.);float z=h*cone*cone;
vec2 dir=r>1e-4?d/r:vec2(0.);
vec3 n=normalize(vec3(dir*h*cone*1.9,.7));
vec3 rf=reflect(vec3(0.,0.,-1.),n);
float env=.5+.5*rf.y;float sp=pow(max(rf.x*.5+rf.y*.86,0.),14.);
vec3 pool=u_base*(1.-.3*length(p/2.));
vec3 sp3=mix(u_base,u_mid,env*env)+u_hi*pow(env,5.)*.35+u_acc*sp*.7;
float cov=smoothstep(0.,.08,z);
float rim=smoothstep(.0,.35,cone)*(1.-smoothstep(.35,.8,cone));
vec3 c3=mix(pool+u_mid*.05*(.5+.5*sin(u_a+p.x*3.)),sp3+u_hi*rim*.06,cov);
o=vec4(c3,1.);}`;
